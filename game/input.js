import {clamp} from './math.js';
export const DEFAULTS={gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',hand:'Space',interact:'KeyE',camera:'KeyC'};
export const ACTIONS={gas:'Accelerate',brake:'Brake / reverse',left:'Steer left',right:'Steer right',hand:'Handbrake',interact:'Marina interaction',camera:'Camera view'};
export const keyLabel=k=>k?.replace(/^Key|^Digit/,'').replace(/^Arrow/,'')||'—';
export class Input{
 constructor(){this.keys=new Set();this.edges=new Set();this.padEdges=new Set();this.previous=[];addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code)&&(!['INPUT','SELECT','BUTTON'].includes(e.target?.tagName)||e.code.startsWith('Arrow')))if(e.code!=='Tab')e.preventDefault();if(!e.repeat)this.edges.add(e.code);this.keys.add(e.code);});addEventListener('keyup',e=>this.keys.delete(e.code));addEventListener('blur',()=>this.clear());}
 clear(){this.keys.clear();this.edges.clear();this.padEdges.clear();}
 poll(){const p=[...(navigator.getGamepads?.()||[])].find(Boolean);this.pad=p;const next=p?.buttons.map(b=>b.pressed)||[];next.forEach((b,i)=>{if(b&&!this.previous[i])this.padEdges.add(i);});this.previous=next;}
 press(code,pad){const has=this.edges.delete(code);return this.padEdges.delete(pad)||has;}
 sample(keys){const down=(action,other)=>this.keys.has(keys[action])||this.keys.has(other),p=this.pad,axis=Math.abs(p?.axes[0]||0)>.16?p.axes[0]:0,bt=i=>p?.buttons[i]?.value||0;return {gas:Math.max(+down('gas','ArrowUp'),bt(7)),brake:Math.max(+down('brake','ArrowDown'),bt(6)),steer:clamp(-axis+Number(down('left','ArrowLeft'))-Number(down('right','ArrowRight')),-1,1),hand:down('hand')||bt(0)>.5};}
}
