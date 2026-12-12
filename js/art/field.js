// Pixel clusters with a shared light source. Draw once, never in the frame loop.
function upgradeField(cache, icons) {
    const ink='#22213c', cream='#fff3be';
    let g;
    function image(w,h,draw) {
        const c=document.createElement('canvas');
        c.width=w; c.height=h; g=c.getContext('2d'); draw(); return c;
    }
    function p(x,y,w,h,col) { g.fillStyle=col; g.fillRect(x,y,w,h); }
    function blob(x,y,a,b,c) {
        for(let i=-b;i<=b;i++) {
            const d=Math.round(a*Math.sqrt(1-i*i/(b*b)));
            p(x-d,y+i,2*d+1,1,c);
        }
    }
    function glint(x,y) { p(x-2,y,5,1,cream); p(x,y-2,1,5,'#ffffff'); }
    const bark=['#40233d','#7f4139','#cb723c','#ffbc68'];
    function stump(x,y) {
        p(x-5,y-4,11,5,ink); p(x-6,y-1,13,2,ink);
        p(x-4,y-4,9,5,bark[1]); p(x-4,y-3,2,4,bark[2]);
        blob(x,y-4,5,2,bark[0]); blob(x,y-4,4,1,bark[3]); p(x-1,y-4,3,1,bark[2]);
    }
    cache.stump=[image(16,16,()=>stump(8,14))];
    const forests=[
        ['#153f44','#18705b','#389b51','#84c94b','#d2ed79'],
        ['#1e3444','#16525a','#1b8372','#51b878','#abdf7c'],
        ['#493143','#92463e','#d6653e','#ff9c3f','#ffde69'],
        ['#551f49','#a43458','#eb5557','#ff8a62','#ffe488'],
        ['#252255','#443682','#6358ba','#929ae9','#a2e5ff'],
        ['#313b79','#456499','#72b2c7','#b3e5db','#fffcec']
    ];
    function tree(type,f) {
        const a=forests[type];
        p(12,19,8,18,ink); p(13,23,6,13,bark[1]); p(13,28,2,8,bark[2]);
        p(16,26,2,7,bark[0]); p(9,36,14,2,ink); p(11,35,5,2,bark[2]); p(17,35,5,2,bark[1]);
        if(type===1 || type===4) {
            for(let t=2;t>=0;t--) for(let i=0;i<14;i++) {
                const d=Math.floor(i*(.85-.12*t)),x=16+(t?f:0),y=16-t*7+i;
                p(x-d-1,y,2*d+3,1,a[0]);
                p(x-d,y,2*d+1,1,a[1]); p(x-d,y,d+1,1,a[2]);
                if(i<11) p(x-d,y,1+Math.floor(d*.45),1,a[3]);
                if(i%4===1) p(x-d+1,y,2,1,a[4]);
                if(i>7 && i%3) p(x+3,y,2,1,a[0]);
            }
        } else {
            // Overlap lobes from the shaded skirt up to the sunlit crown.
            for(const [dx,y,w,h] of [[15,22,10,7],[23,18,7,7],[8,19,7,7],[17,14,9,8],[9,11,6,5],[21,10,6,5],[15,7,6,5]]) {
                const x=dx+(y<17?f:0);
                blob(x,y,w,h,a[0]); blob(x,y-1,w-1,h-1,a[1]);
                blob(x-1,y-2,w-2,h-2,a[2]); blob(x-2,y-3,w-3,h-3,a[3]);
                p(x-3,y-h+1,3,1,a[4]); p(x-4,y-h+2,2,1,a[4]);
                for(let i=0;i<6;i++) p(x-4+i*3%9,y-1+i*5%4,2,1,a[1+i%3]);
                if(type===0 && y%2) { p(x+2,y,2,3,'#cd3946'); p(x+2,y,1,1,'#ffbc66'); }
            }
        }
    }
    const woods=forests.map((_,i)=>[0,1].map(f=>image(32,38,()=>tree(i,f))));
    cache.tree=woods[0]; cache.tree.variants=woods.slice(0,3);
    ['hartley','ooli','barnard','sirius'].forEach((name,i)=>{ cache['tree_'+name]=woods[[0,3,4,5][i]]; });

    const stone=['#3b3450','#605975','#89889b','#cfcabe'];
    // Split facets and offset peaks keep the veins legible against the host rock.
    function facet(x,y,w,h,a,pointed) {
        for(let i=0;i<h;i++) {
            const d=Math.min(w,1+Math.floor(i*w/(h*(pointed ? 0.48 : 0.26))),h-i+2);
            const axis=pointed?x+Math.floor((h-i)/6):x;
            p(axis-d,y+i,2*d+1,1,ink);
            p(axis-d+1,y+i,2*d-1,1,a[i>h*.77?0:1]);
            p(axis-d+1,y+i,d,1,a[i>h*.73?1:2]);
            if(i<h*.48) p(axis-d+1,y+i,d,1,a[3]);
            if(i<h*.65) p(axis+1,y+i,Math.max(0,d-2),1,a[i<h*.35?2:0]);
        }
    }
    const resources={
        rock:['metal','762f32 b24834 f38342 ffce89'],
        tiore:['titanium','452f72 7259a6 b698ff ede1ff'],
        goldrock:['gold','8e4123 d27618 ffbd22 fff494'],
        silverrock:['silver','374867 6985a5 c4d7e4 ffffff'],
        meteor:['meteorite','3f204e 8d427d f074be ffcfb8'],
        crystal:['gem','163893 197ac8 3ed9fa ceffff',19],
        lunarite:['lunarite','424d98 7785e2 bccfff fffeed',13],
        silica:['silicon','862344 dd3e56 ff8b87 ffe3bd',15],
        icecrystal:['ice','3864a2 73a9d4 aeeeff ffffff',23],
        exoticnode:['exotic','134052 00978b 4df5aa c8ffdd',17]
    };
    for(const [key,[id,colors,h]] of Object.entries(resources)) {
        const a=colors.split(' ').map(s=>'#'+s);
        cache[key]=[0,1].map(f=>image(28,28,()=>{
            blob(14,23,12,4,ink); blob(14,22,11,4,stone[1]);
            if(h) {
                facet(19,12,5,12,a,true); facet(11,24-h,5,h,a,true);
                facet(6,16,4,9,a,true); facet(15,17,4,9,a,true);
            } else {
                facet(15,5,9,19,stone); facet(8,13,7,12,stone); facet(21,15,6,10,stone);
                facet(14,6,4,7,a); facet(8,14,3,6,a); facet(20,14,4,7,a);
            }
            if(f) glint(12,h?25-h:7);
        }));
        cache[key+'Done']=[image(16,16,()=>{
            facet(5,10,4,5,stone); facet(11,8,3,6,a); p(14,14,2,1,a[2]);
        })];
        icons[id]=image(16,16,()=>{
            facet(7,1,6,14,a,!!h); if(h) facet(12,7,3,8,a,true);
        }).toDataURL();
    }
    for(const [key,col,light] of [['oil','#353356','#a594ec'],['vent','#d18d33','#ffff96'],['flare','#ee4031','#ffdd57']]) {
        cache[key]=[0,1].map(f=>image(20,20,()=>{
            blob(9,15,9,4,ink); blob(9,14,8,3,col); p(4,14,4,1,light);
            for(let i=0;i<3;i++) {
                let x=5+i*4,y=11-(i*5+f*3)%9;
                blob(x,y,2,2,ink); blob(x,y,1,1,col); p(x-1,y-1,1,1,light);
            }
        }));
        cache[key+'Done']=[image(16,16,()=>{ blob(8,13,7,2,ink); p(4,12,6,1,col); })];
    }
    const colors={oil:'#70629c',methane:'#f7c951',hydrogen:'#57cfff',helium:'#ff85c9',plasma:'#ff7239',antimatter:'#ac53f4'};
    for(const [id,col] of Object.entries(colors)) icons[id]=image(16,16,()=>{
        blob(7,9,6,6,ink); blob(7,9,5,5,col); blob(5,7,1,1,cream);
        if(id==='oil'||id==='plasma') for(let i=0;i<6;i++) p(7-i,i+1,i*2+1,1,col);
        else blob(12,4,3,3,col);
    }).toDataURL();
    icons.wood=image(16,16,()=>{
        for(let i=0;i<7;i++) blob(10-i,5+i,4,4,bark[1]);
        blob(4,11,4,4,bark[0]); blob(4,11,3,3,bark[3]); blob(4,11,1,1,bark[1]);
    }).toDataURL();
    icons.charcoal=image(16,16,()=>{ facet(9,1,6,12,stone); facet(5,7,5,8,[ink,ink,stone[0],stone[1]]); }).toDataURL();
    icons.energy=image(16,16,()=>{
        for(let i=0;i<8;i++) { p(9-i,i,4,1,cream); p(12-i,i+7,4,1,'#ffba3a'); }
        p(2,7,11,2,'#ffba3a');
    }).toDataURL();
    for(const [id,col] of [['science','#c988ff'],['fuel','#ff6143']]) icons[id]=image(16,16,()=>{
        if(id==='science') {
            p(5,1,6,2,cream); p(6,3,4,5,cream);
            for(let i=0;i<8;i++) p(5-Math.floor(i/2),7+i,6+2*Math.floor(i/2),1,i<2?cream:col);
            p(6,10,2,2,cream);
        } else {
            p(3,5,11,10,col); p(4,2,3,3,cream); p(9,2,5,4,col); p(10,3,3,2,ink);
            p(8,7,2,6,cream); p(6,9,6,2,cream);
        }
    }).toDataURL();
}
