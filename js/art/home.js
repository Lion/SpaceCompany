// Flat 4B. The tenant builds model rockets and dreams about leaving the city.
function apartmentFloor(g) {
    function fill(x,y,w,h,c) { g.fillStyle = c; g.fillRect(x,y,w,h); }
    // Blue enamel kitchen tiles, a strip of brass at the transition to wood.
    for (let y=32; y<64; y+=8) for (let x=112; x<208; x+=8) {
        fill(x,y,8,8,'#526174');
        fill(x,y,7,7,(x+y)%16 ? '#8eafb0' : '#71929e');
        fill(x,y,7,1,'#abc7be');
        fill(x+1,y+1,1,1,'#c9d6bf');
    }
    fill(111,32,1,33,'#e5aa63'); fill(112,64,96,1,'#e5aa63');
    // Indigo bedside runner with a woven constellation.
    fill(18,67,43,18,'#392a48'); fill(19,68,41,16,'#635090');
    fill(21,70,37,12,'#403568');
    for (let x=23;x<59;x+=8) {
        fill(x,75,3,1,'#ffc16b'); fill(x+1,73,1,5,'#ffc16b');
        fill(x+4,78,1,1,'#eee3bb');
    }
    // Pinned star charts and a string of lights over the bed.
    fill(17,15,46,16,'#342c51'); fill(18,16,44,14,'#344572');
    for (let i=0;i<25;i++) fill(19+i*17%42,17+i*7%12,1,1,'#96e2ff');
    for (let i=0;i<48;i++) {
        let y=12+Math.round(Math.sin(i/15)*5);
        fill(16+i,y,1,1,'#28243e');
        if(i%7===2) {
            fill(16+i,y+1,1,3,'#cf7258');
            fill(16+i,y+2,2,2,'#ffdf87');
        }
    }
}

function upgradeHome(cache) {
    const ink='#271c37', plum='#56304a', wood='#a5523d', oak='#e7874c', gold='#ffca62',
        milk='#fff4ce', white='#fffef1', steel='#99afc2', sky='#60ddf1', navy='#28436a',
        teal='#197984', red='#e64143', coral='#ff8053', leaf='#76c84a';
    let g;
    function sprite(name,w,h,draw,count=1) {
        cache[name]=Array.from({length:count},(_,f)=>{
            const c=document.createElement('canvas');
            c.width=w; c.height=h; g=c.getContext('2d');
            draw(f);
            return c;
        });
    }
    function r(x,y,w,h,c) { g.fillStyle=c; g.fillRect(x,y,w,h); }
    function box(x,y,w,h,c,edge=ink) {
        r(x,y,w,h,edge); r(x+1,y+1,w-2,h-2,c);
    }
    function oval(x,y,a,b,c) {
        for(let j=-b;j<=b;j++) {
            const dx=Math.round(a*Math.sqrt(1-j*j/(b*b)));
            r(x-dx,y+j,2*dx+1,1,c);
        }
    }
    function cabinet(x,y,w,h) {
        box(x,y,w,h,wood); r(x+1,y+1,w-2,2,oak);
        box(x+2,y+4,w-4,h-6,oak,plum);
        r(x+w/2-2,y+6,4,1,gold);
        for(const i of [x+1,x+w-3]) r(i,y+h,2,1,ink);
    }
    sprite('bedBlue',16,34,()=>{
        box(0,0,16,34,wood); box(1,2,14,28,steel);
        box(1,3,14,10,milk,navy); r(3,4,9,2,white);
        box(0,12,16,18,'#3367ac'); r(1,13,14,3,sky); r(2,16,2,12,'#498ed2');
        oval(8,22,4,4,gold); oval(10,21,3,3,'#3367ac');
        r(12,25,1,1,white); r(5,18,1,1,milk); r(1,30,14,1,oak);
    });
    function alarm(f,on) {
        cabinet(1,15,14,12);
        const x=8+f;
        for (const side of [-1,1]) {
            oval(x+4*side,4,3,3,ink); oval(x+4*side,4,2,2,on?gold:steel);
            r(x+4*side,14,2,2,ink);
        }
        oval(x,9,7,6,ink); oval(x,9,6,5,red); oval(x,9,4,4,milk);
        r(x,6,1,4,ink); r(x-2,9,2,1,ink); r(x,9,1,1,red);
        if(on) { r(0,1+f,1,3,gold); r(14,1,2,1,gold); }
    }
    sprite('alarm',16,28,f=>alarm(f,true),2);
    sprite('alarmOff',16,28,()=>alarm(0,false));
    sprite('fridge',16,32,()=>{
        box(0,1,16,31,navy); box(0,0,15,12,'#86e6ce'); box(0,11,15,19,'#5bbfba');
        r(1,1,12,1,milk); r(1,12,12,1,milk); r(12,13,2,16,teal);
        for(const y of [6,14]) { r(2,y,2,5,navy); r(2,y,1,4,white); }
        r(6,4,5,5,milk); r(7,3,2,2,red); r(7,6,3,1,wood);
        r(8,18,3,3,gold); r(9,17,2,1,leaf);
    });
    function sink(dirty) {
        cabinet(0,14,16,13); cabinet(16,14,16,13);
        box(0,8,32,9,steel); r(1,9,30,2,white); box(3,10,15,5,navy);
        r(4,11,12,2,teal);
        r(4,3,3,9,navy); r(4,2,8,3,navy); r(10,4,2,3,navy);
        r(5,3,6,1,white); r(5,4,1,7,white); r(10,7,1,2,sky);
        if(dirty) {
            for(let i=0;i<4;i++) {
                let x=14+i%2,y=11-i*3;
                oval(x+6,y,6,2,navy); oval(x+6,y-1,6,1,milk); r(x+4,y-1,4,1,wood);
            }
            box(25,6,6,5,coral); r(24,7,2,3,red);
        } else for(let i=20;i<=28;i+=3) { r(i,5,2,9,navy); r(i,5,1,7,white); }
    }
    sprite('sink',32,28,()=>sink(true)); sprite('sinkClean',32,28,()=>sink(false));
    function plant(alive) {
        box(4,17,12,10,wood); box(2,15,16,5,coral); r(6,20,2,5,oak);
        r(8,5,2,11,'#315638');
        for(const [x,y,dir] of [[9,4,1],[7,7,-1],[11,10,1],[7,12,-1]]) {
            for(let i=0;i<6;i++) {
                let t=y+(alive?-Math.floor(i/2):Math.floor((i-2)*(i-2)/3));
                r(x+i*dir,t,2,4,ink); r(x+i*dir,t+1,2,2,alive?leaf:'#bda340');
                if(i<4) r(x+i*dir,t+1,1,1,alive?'#cdf77a':gold);
            }
        }
        if(alive) oval(10,3,3,2,coral);
    }
    sprite('plantSad',20,28,()=>plant(false)); sprite('nPlant',20,28,()=>plant(true));
    function bowl(f,fed) {
        cabinet(2,19,16,13);
        oval(10,11,9,9,ink); oval(10,11,8,8,sky); oval(10,12,7,6,'#228cc8');
        box(3,2,14,4,white,navy); r(4,7,1,4,white); r(5,6,2,1,white);
        r(6,17,9,1,gold); r(14,14,1,3,leaf);
        const x=9+f;
        oval(x,12,4,3,'#bf3f2c'); oval(x,11,3,2,'#ff9c1a');
        r(x-2,10,1,2,ink); r(x+4,10+f,2,4,coral); r(x,12,1,1,milk);
        r(6,9-f,1,1,white); r(8,7-f,1,1,white);
        if(fed) { r(8,6,2,1,gold); r(11,7,1,1,gold); }
    }
    sprite('fishbowl',20,33,f=>bowl(f,false),2);
    sprite('fishFed',20,33,f=>bowl(f,true),2);
    sprite('tv',32,32,f=>{
        cabinet(0,20,32,11);
        for(let i=0;i<6;i++) { r(14-i,6-i,2,1,ink); r(15+i,6-i,2,1,ink); }
        box(1,6,30,15,plum); box(3,7,21,13,navy);
        r(4,8,19,1,sky); r(4,17,19,2,red); r(5,17,6,1,white); r(12,17,8,1,milk);
        oval(8,13,3,3,'#6295eb'); r(7,11,3,2,leaf); r(9,13,2,2,leaf);
        r(16,10,3,5,white); r(17,9,1,2,red); r(15,14,5,1,red); r(17,15,1,1+f,gold);
        for(const y of [10,15]) oval(27,y,1,1,gold);
    },2);
    sprite('sofa',36,21,()=>{
        box(2,1,32,19,plum); box(3,2,15,10,red); box(18,2,15,10,red);
        r(4,3,28,1,coral); box(6,6,8,7,gold,wood); r(8,8,4,2,milk);
        box(2,12,32,5,coral); r(18,13,1,3,wood);
        for(const x of [0,30]) { box(x,9,6,10,red); r(x+1,10,4,2,coral); r(x+2,19,2,2,ink); }
    });
    sprite('rugWorn',49,44,()=>{
        box(0,0,49,44,teal,navy); box(2,2,45,40,navy,gold);
        for(let y=5;y<41;y+=6) for(let x=5;x<46;x+=6) oval(x,y,1,1,'#48729c');
        oval(24,22,11,10,teal); oval(24,22,9,8,'#429da3');
        for(let x=8;x<=40;x++) r(x,26-Math.floor(x/5),1,2,gold);
    });
    sprite('lamp',16,33,()=>{
        oval(8,30,6,2,ink); r(7,11,3,19,wood); r(7,12,1,18,gold);
        for(let i=0;i<12;i++) { let d=Math.floor(i/3); r(4-d,i,8+2*d,1,ink); if(i)r(5-d,i,6+2*d,1,i<9?gold:milk); }
        r(12,12,1,5,ink); r(12,16,2,2,gold);
    });
    sprite('letter',18,13,()=>{
        box(0,0,18,13,milk); r(1,1,16,1,white);
        for(let i=0;i<8;i++) { r(1+i,2+Math.floor(i/2),2,1,wood); r(16-i,2+Math.floor(i/2),1,1,wood); }
        oval(9,6,2,2,red); r(9,5,1,1,gold);
    });
    sprite('nTable',30,26,()=>{
        box(3,17,3,9,wood); box(24,17,3,9,wood);
        box(0,8,30,13,oak); r(1,18,28,2,wood); box(3,10,15,7,navy,sky);
        r(5,13,10,1,sky); r(10,11,1,5,sky);
        // A half-assembled model rocket and a spanner on a blueprint.
        box(19,13,9,4,plum); box(21,3,5,12,milk); r(22,1,3,4,red);
        r(23,0,1,2,red); r(22,7,3,3,teal); r(19,11,2,4,red); r(26,11,2,4,red);
        r(5,8,6,1,steel); r(5,7,2,3,steel);
    });
    sprite('nDoor',24,16,()=>{
        box(0,0,24,16,wood); box(2,1,20,15,navy); r(4,3,16,13,ink);
        r(5,3,3,12,oak); r(8,3,2,12,wood); r(9,9,2,2,gold);
        for(let i=0;i<4;i++) r(14-i,11-i,1+i*2,1,milk);
        r(13,4,3,4,milk);
    });
    sprite('nChair',14,20,()=>{
        box(0,0,5,20,wood); box(2,9,12,6,oak); r(3,10,10,2,red); r(11,15,2,5,ink);
    });
    sprite('windowRain',32,22,f=>{
        box(0,0,32,22,oak); box(2,2,28,18,'#6878b5');
        for(let x=3;x<29;x+=5) {
            let y=6+x*7%6;
            r(x,y,4,19-y,navy); r(x+1,y+2,1,2,gold); r(x+2,y+5,1,2,steel);
            r(x+1,4+(x+3*f)%9,1,3,sky);
        }
        r(15,2,2,18,oak); r(2,11,28,1,oak); r(1,20,30,1,gold);
        for(const x of [0,28]) { r(x,1,4,18,plum); r(x+1,1,2,12,red); r(x,13,4,1,gold); }
    },2);
}
