import {dist,clamp} from './math.js';
import {Harbour,Population} from './actors.js';
import {car,drive,move} from './vehicle.js';
import {COLS,ROWS,HALF,BRIDGES} from './world.js';
export const IDLE={gas:0,brake:0,steer:0,hand:false};
export class Session{
 constructor(city,spec){this.city=city;this.player=car(spec,-129.5,16,Math.PI);this.harbour=new Harbour();this.people=new Population();this.elapsed=0;this.distance=0;this.level=1;this.score=0;this.result=null;this.notice={head:'DISPATCH ONLINE',body:'Stay mobile. Pursuit escalates as you survive.',until:4};this.shake=0;}
 get subject(){return this.harbour.boat||this.player;}
 notify=(head,body)=>{this.notice={head,body,until:this.elapsed+4.8};};
 update(dt,input=IDLE,interact=false,cameraYaw=this.player.yaw,onImpact=()=>{}){if(this.result)return;const p=this.player,h=this.harbour,prev={x:this.subject.x,z:this.subject.z};this.elapsed+=dt;this.shake=Math.max(0,this.shake-dt*2.4);this.wet=(this.elapsed%153)>98&&(this.elapsed%153)<125;const impact=value=>{this.shake=clamp(value/28,.1,1);onImpact(value);};
  if(!h.boat){const road=(COLS.some(x=>Math.abs(p.x-x)<6.4)||ROWS.some(z=>Math.abs(p.z-z)<6.4)&&(Math.abs(p.x)>30||BRIDGES.includes(ROWS.find(z=>Math.abs(p.z-z)<6.4))));drive(p,input,dt,!road&&!h.ferry.deck,this.wet);move(p,dt,(x,z,r)=>Math.abs(x)>HALF||Math.abs(z)>HALF||h.blocked(x,z,r)||!h.ferry.deck&&!!this.city.hit(x,z,r),impact);}
  h.update(p,input,interact,dt,this.elapsed,this.wet,this.notify);const next=clamp(1+Math.floor((this.elapsed+this.people.pedHits*11)/29),1,5);if(next>this.level){this.level=next;this.notify(`PURSUIT LEVEL ${next}`,['','', 'Motorcycle units joining the pursuit.','Air support has been dispatched.','Marine patrols are responding.','Maximum response. Stay mobile.'][next]);}
  const capture=this.people.update(this.city,p,h,this.level,this.elapsed,dt,cameraYaw,impact,this.notify);if(!interact)this.distance+=Math.min(dist(prev,this.subject),dt*75);this.score=Math.max(0,Math.floor(this.elapsed*12+this.distance*.36+this.level*75-this.people.pedHits*180));if(capture||p.health<=0)this.result={reason:capture?'BUSTED':'VEHICLE DISABLED',time:this.elapsed,dist:this.distance,level:this.level,score:this.score};
 }
}
