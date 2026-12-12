// Public transport and settlements. Keep every facade centred on its map footprint.
function upgradePlaces(cache) {
    const ink='#211e3b', blue='#314672', sea='#258695', glass='#7ed4de',
        red='#de4846', orange='#ff9450', sun='#ffdc76', ivory='#fff3d2', steel='#91a1ba';
    let g;
    function draw(name,w,h,fn,count=1) {
        cache[name]=Array.from({length:count},(_,f)=>{
            const c=document.createElement('canvas');
            c.width=w; c.height=h; g=c.getContext('2d'); fn(f); return c;
        });
    }
    function p(x,y,w,h,c) { g.fillStyle=c; g.fillRect(x,y,w,h); }
    function box(x,y,w,h,c) {
        p(x,y,w,h,ink); p(x+1,y+1,w-2,h-2,c);
    }
    draw('train',160,36,f=>{
        for(const x of [12,32,119,139]) {
            box(x,29,11,6,blue); p(x+2,31,7,2,steel);
        }
        box(5,4,150,28,blue); box(1,9,158,20,ivory);
        box(8,3,144,6,steel); p(10,4,140,1,ivory);
        for(const x of [20,111]) {
            box(x,0,29,5,steel);
            for(let i=0;i<8;i++) p(x+2+i*3,1,1,3,blue);
        }
        p(2,9,156,14,sea); p(2,23,156,3,orange); p(2,26,156,2,red);
        for(const x of [6,24,47,86,104,137]) {
            box(x,10,16,11,blue); p(x+1,11,14,5,glass);
            p(x+2,11,4,2,ivory); p(x+10,13,3,7,ink); p(x+9,16,5,4,ink);
        }
        for(const x of [65,74,122,131]) {
            box(x,8,10,22,red); box(x+2,10,6,10,glass); p(x+3,22,4,1,sun);
        }
        box(64,3,20,5,blue); p(66,5,16,1,f?sun:orange);
        for(const x of [1,156]) p(x,22,3,3,f?ivory:sun);
    },2);
    draw('ticketMachine',20,32,f=>{
        box(0,2,20,30,blue); box(1,0,18,7,sun);
        p(6,2,8,3,red); p(11,2,1,3,ivory);
        box(2,7,16,11,sea); p(4,9,11,2,glass); p(4,13,7,1,ivory); p(13,14,2,2,sun);
        box(1,18,18,12,steel); p(3,20,10,2,ink); p(15,20,2,3,red);
        p(4,21,8,5+f,ivory); p(5,23,5,1,red); p(5,25,4,1,blue);
    },2);
    draw('bench',32,17,()=>{
        for(const x of [3,26]) box(x,1,4,16,blue);
        for(const y of [0,4,9]) {
            box(0,y,32,5,'#aa5136'); p(1,y+1,30,1,orange);
            p(4,y+2,1,1,sun); p(27,y+2,1,1,sun);
        }
    });
    draw('pigeon',14,12,f=>{
        p(5,9,1,3,orange); p(8,9,1,3,orange); p(0,6,11,4,ink);
        box(2,4,10,7,steel); box(7,f,6,7,blue); p(10,2+f,1,1,ivory);
        p(12,3+f,2,1,sun); p(7,5+f,5,2,sea); p(3,6,4,2,blue);
    },2);
    draw('rocketPoster',16,19,()=>{
        box(0,0,16,19,blue); p(2,15,12,2,orange);
        for(let i=0;i<10;i++) p(3+i,13-i,3,2,i<4?sun:ivory);
        p(11,3,3,3,red); p(8,6,2,2,glass); p(4,4,2,2,sun); p(12,12,1,1,ivory);
    });

    // Hartley's pitched roofs, timber framing and flower boxes.
    const roofs=[['#394468','#5577a5'],['#33625e','#51aa93'],['#643653','#b75868'],
        ['#96354a','#eb5e43'],['#724036','#b36b43'],['#70314b','#d7465e'],['#13596d',sea]];
    roofs.forEach(([dark,light],i)=>{
        const name=['bHouseA','bHouseB','bHouseC','bHouseRed','bHouseWood','bShop','bTeahouse'][i];
        draw('hartley_'+name,48,48,()=>{
            box(4,19,40,28,'#eab373'); p(6,23,36,17,ivory);
            box(33,3,7,16,'#a04638'); box(32,2,9,4,orange);
            for(let y=0;y<20;y++) {
                const x=10-Math.floor(y/2);
                p(x,4+y,48-2*x,1,ink); p(x+1,4+y,46-2*x,1,y%4===3?dark:light);
                if(y%4!==3) for(let j=x+3+(Math.floor(y/4)%2)*3;j<47-x;j+=7) p(j,4+y,1,1,dark);
            }
            p(10,4,28,2,orange); p(1,24,46,2,ink);
            for(const x of [5,17,30,41]) p(x,26,2,18,'#66364a');
            for(const x of [8,32]) {
                box(x,30,8,9,blue); p(x+1,31,6,4,sun); p(x+3,31,1,7,ink);
                p(x-1,39,10,2,'#307252'); p(x,38,2,2,red); p(x+5,37,2,2,orange);
            }
            box(19,29,11,18,dark); box(21,31,7,7,sun); p(26,40,2,1,ivory);
            p(17,46,15,2,steel);
            if(i>=5) {
                for(let x=4;x<44;x+=4) p(x,23,4,6,x%8?ivory:light);
                box(16,9,16,12,ink);
                if(i===6) { p(19,12,8,5,ivory); p(27,13,2,3,sun); p(18,18,11,1,ivory); }
                else { p(19,14,10,4,orange); p(21,12,6,2,sun); p(23,14,2,3,ivory); }
            } else {
                box(19,10,10,10,ivory); box(21,12,6,6,blue); p(22,13,4,2,glass);
            }
        });
    });
    // Three distinct skylines: coral pods, broken arches and ivory spires.
    for(const key of Object.keys(cache)) {
        const [city,base]=key.split('_');
        if(!['ooli','barnard','sirius'].includes(city) || !/^(bHouse|bShop|bTea|bTower|bIgloo|bHut|r[A-Z])/.test(base)) continue;
        const {width:w,height:h}=cache[key][0], cx=w/2;
        const ruin=city==='barnard', coral=city==='ooli';
        const bright=ruin?glass:coral?'#68ffd2':sun, body=ruin?'#495681':coral?'#bd4260':ivory;
        const shadow=ruin?'#263050':coral?'#61274f':'#9d6c56';
        const offset=(base.charCodeAt(base.length-1)%3)*3;
        draw(key,w,h,()=>{
            box(3,h-20,w-6,19,shadow);
            for(let x=5;x<w-6;x+=6) { p(x,h-17,4,13,body); p(x+1,h-15,2,6,bright); }
            if(ruin) {
                for(let x=4;x<w-10;x+=12) {
                    let y=4+(x*7+offset)%23;
                    box(x,y,10,h-y-4,shadow); p(x+1,y+1,4,h-y-6,body); p(x,y,7,2,steel);
                    p(x+2,y+4,1,6,bright); p(x+5,y+7,3,2,ink);
                }
            } else {
                for(let i=0;i<3;i++) {
                    const x=cx+(i-1)*Math.floor(w/4), top=i===1?3:10+offset, bottom=h-14;
                    for(let y=top;y<=bottom;y++) {
                        const t=(y-top)/(bottom-top);
                        const d=coral?Math.round(Math.sin(t*2.7)*w*.21):Math.floor(t*w*.22);
                        p(x-d-1,y,d*2+3,1,ink); p(x-d,y,d*2+1,1,shadow);
                        p(x-d,y,d+1,1,body); if(d>3) p(x-d+1,y,1,1,bright);
                    }
                    p(x-1,top-2,3,4,bright);
                }
            }
            box(2,h-20,w-4,5,shadow); p(3,h-19,w-6,1,bright);
            box(cx-6,h-16,12,16,body); box(cx-4,h-13,8,13,shadow);
            p(cx-2,h-11,4,9,bright); p(cx,h-11,1,9,ink);
        });
    }
}
