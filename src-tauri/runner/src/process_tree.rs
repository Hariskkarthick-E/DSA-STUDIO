// Resource management for trusted local code, not an isolation sandbox.
use std::io;
use std::process::{Child, Command};

#[cfg(windows)]
mod platform {
    use super::*;
    use std::os::windows::{io::AsRawHandle, process::CommandExt};
    use windows_sys::Win32::{
        Foundation::{CloseHandle, HANDLE},
        System::{
            JobObjects::{
                AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
                SetInformationJobObject, TerminateJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
                JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
            },
            Threading::CREATE_NO_WINDOW,
        },
    };

    pub fn configure(command: &mut Command) {
        command.creation_flags(CREATE_NO_WINDOW);
    }

    pub struct Tree(HANDLE);
    impl Tree {
        pub fn spawn(command: &mut Command) -> io::Result<(Child, Self)> {
            unsafe {
                let handle = CreateJobObjectW(std::ptr::null(), std::ptr::null());
                if handle.is_null() {
                    return Err(io::Error::last_os_error());
                }
                let job = Self(handle);
                let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
                limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
                if SetInformationJobObject(
                    job.0,
                    JobObjectExtendedLimitInformation,
                    (&limits as *const JOBOBJECT_EXTENDED_LIMIT_INFORMATION).cast(),
                    std::mem::size_of_val(&limits) as u32,
                ) == 0
                {
                    return Err(io::Error::last_os_error());
                }
                // Prepare the job before starting the child, then attach immediately.
                // std::process still starts the child before assignment. Resource management
                // is not isolation; fail closed if assignment is denied.
                let mut child = command.spawn()?;
                if AssignProcessToJobObject(job.0, child.as_raw_handle() as HANDLE) == 0 {
                    let error = io::Error::last_os_error();
                    let _ = child.kill();
                    let _ = child.wait();
                    return Err(error);
                }
                Ok((child, job))
            }
        }
        pub fn terminate(&self) {
            unsafe {
                TerminateJobObject(self.0, 1);
            }
        }
    }
    impl Drop for Tree {
        fn drop(&mut self) {
            unsafe {
                CloseHandle(self.0);
            }
        }
    }
}

#[cfg(unix)]
mod platform {
    use super::*;
    use std::os::unix::process::CommandExt;
    pub fn configure(command: &mut Command) {
        command.process_group(0);
    }
    pub struct Tree(i32);
    impl Tree {
        pub fn spawn(command: &mut Command) -> io::Result<(Child, Self)> {
            let child = command.spawn()?;
            let tree = Self(child.id() as i32);
            Ok((child, tree))
        }
        pub fn terminate(&self) {
            unsafe {
                libc::kill(-self.0, libc::SIGKILL);
            }
        }
    }
    impl Drop for Tree {
        fn drop(&mut self) {
            self.terminate();
        }
    }
}

#[cfg(not(any(windows, unix)))]
compile_error!("The runner supports Windows and Unix process management only.");

pub use platform::{configure, Tree};
