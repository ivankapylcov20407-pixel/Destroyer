// One accurate opening shot per crouched burst; later spread radii are halved.
export function createAccuracy(){let crouchedBefore=false,last=-Infinity;return{
 reset(){crouchedBefore=false;last=-Infinity;},
 shot(crouched,now,interval){const first=crouched&&(!crouchedBefore||now-last>Math.max(350,interval*2));crouchedBefore=crouched;last=now;return first?0:crouched?.5:1;},
 release(){crouchedBefore=false;}
};}
