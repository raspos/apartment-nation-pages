function regionalPull(t){
  // Give the change in scale time to register, then resume the wider move.
  const x=Math.min(1,Math.max(0,t))
  const [a,b,u,v,m,n]=x<.30?[0,.30,0,.458,0,.29]:
    x<.71?[.30,.71,.458,.593,.29,.29]:[.71,1,.593,1,.29,0]
  const k=(x-a)/(b-a)
  return u+(v-u)*k*k*(3-2*k)+(b-a)*k*(1-k)*((1-k)*m-k*n)
}
if(typeof module!=='undefined'&&module.exports)module.exports=regionalPull
