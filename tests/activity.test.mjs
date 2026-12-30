import test from 'node:test';
import assert from 'node:assert/strict';
import {activity,goalValue,localDay} from '../reference/activity.js';
const entries=['a','b','c','d'].map((id,i)=>({id,kind:i===3?'template':'problem',topic:i<2?'Trees':'Graphs'}));
const date=d=>new Date(2026,0,1+d,12).getTime();
const row=(day,id='a',status='wrong',mode='suite')=>({at:date(day),id,status,mode});
const stats=rows=>activity(rows,entries,date(0));
test('local days cross year boundaries and count distinct problems',()=>{
 const a=stats([row(0),row(0),row(0,'b','completed','run'),row(-1),row(-2),row(-4)]);
 assert.equal(a.days.get(a.today).size,2);assert.equal(a.current,3);assert.equal(a.best,3);
 assert.equal(localDay(date(0))-localDay(date(-1)),1);
});
test('yesterday keeps a streak alive until today ends, missed days reset it',()=>{
 assert.equal(stats([row(-1),row(-2)]).current,2);
 const a=stats([row(-2),row(-3),row(-4)]);
 assert.equal(a.current,0);assert.equal(a.best,3);
});
test('templates, future dates, stopped attempts and setup failures are excluded',()=>{
 assert.equal(stats([row(0,'d'),row(1),...['cancelled','compiler_missing','infrastructure_error'].map(s=>row(0,'a',s))]).days.size,0);
});
test('weak topics use latest full judge per problem and a 30-day window',()=>{
 const a=stats([row(-1,'a','accepted'),row(-2),row(-3),row(-30,'b'),row(-29,'c'),row(0,'c','passed','single')]);
 assert.equal(a.judged,2);assert.equal(a.weak.length,1);assert.equal(a.weak[0].topic,'Graphs');
});
test('daily goals accept whole numbers from 1 to 20',()=>{
 for(const n of [-1,0,1.5,21,null,'bad'])assert.equal(goalValue(n),2);
 assert.equal(goalValue('5'),5);
});
test('a single attempt is a one-day record and a retry can recover a topic',()=>{
 const a=stats([row(0,'a','accepted'),row(-1,'a','wrong')]);
 assert.equal(a.weak.length,0);
 assert.equal(stats([row(0)]).best,1);
 assert.equal(stats([]).best,0);
});
