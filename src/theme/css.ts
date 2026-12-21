export const css = `
*{box-sizing:border-box}
html,body,#root{height:100%}
body{margin:0;background:#0A0912;color:#F4F1FF;font-family:Barlow,system-ui,sans-serif;overflow-x:hidden}
body::before{content:"";position:fixed;inset:-25%;z-index:0;pointer-events:none;
 background:radial-gradient(38% 38% at 18% 28%,rgba(34,245,210,.20),transparent 70%),radial-gradient(42% 42% at 82% 72%,rgba(255,59,92,.20),transparent 70%),radial-gradient(34% 34% at 62% 8%,rgba(122,92,255,.20),transparent 70%);
 animation:drift 16s ease-in-out infinite alternate}
body::after{content:"";position:fixed;inset:0;z-index:9999;pointer-events:none;opacity:.09;mix-blend-mode:overlay;
 background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")}
#root{position:relative;z-index:1}
::-webkit-scrollbar{width:8px}::-webkit-scrollbar-thumb{background:#322D4E}
@keyframes drift{to{transform:translate(4%,-3%) scale(1.12)}}
@keyframes rise{from{opacity:0;transform:translateY(18px) skewY(1deg)}to{opacity:1;transform:none}}
@keyframes pulse{50%{transform:scale(1.05);filter:brightness(1.25)}}
@keyframes ring{from{transform:scale(.3);opacity:.9}to{transform:scale(1.6);opacity:0}}
@keyframes slideL{from{transform:translateX(-140%) rotate(-25deg)}to{transform:translateX(18%) rotate(0)}}
@keyframes slideR{from{transform:translateX(140%) rotate(25deg) scaleX(-1)}to{transform:translateX(-18%) rotate(0) scaleX(-1)}}
@keyframes flash{0%,40%{opacity:0}48%{opacity:.9}100%{opacity:0}}
@keyframes stamp{0%,45%{transform:scale(3) rotate(-12deg);opacity:0}65%{transform:scale(.92) rotate(-6deg);opacity:1}100%{transform:scale(1) rotate(-6deg);opacity:1}}
@keyframes shake{20%{transform:translate(-9px,4px)}40%{transform:translate(8px,-5px)}60%{transform:translate(-5px,3px)}80%{transform:translate(3px,-2px)}}
@keyframes fall{from{transform:translate(0,-20px) rotate(0);opacity:1}to{transform:translate(var(--x),95vh) rotate(var(--r));opacity:0}}
@keyframes shine{from{transform:translateX(-120%)}to{transform:translateX(220%)}}
.logo{font:italic 28px Anton,Impact,sans-serif;letter-spacing:2px;background:linear-gradient(100deg,#22F5D2,#7A5CFF 50%,#FF3B5C);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 0 24px rgba(122,92,255,.5)}
.btn-wrap{display:inline-flex;flex:1 1 auto;transition:filter .15s;animation:rise .4s both}
.btn-wrap:hover:not(.off){filter:drop-shadow(0 0 14px var(--c))}
.btn-wrap.off{opacity:.35}
.btn{flex:1;position:relative;overflow:hidden;font:italic 700 20px 'Barlow Condensed',sans-serif;letter-spacing:.09em;text-transform:uppercase;border:0;padding:16px 30px;cursor:pointer;
 background:var(--c);color:#0A0912;clip-path:polygon(16px 0,100% 0,calc(100% - 16px) 100%,0 100%);transition:transform .12s}
.btn:hover:not(:disabled){transform:translateY(-2px) skewX(-3deg)}
.btn:active:not(:disabled){transform:scale(.96)}
.btn::after{content:"";position:absolute;inset:0;width:40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-120%)}
.btn:hover:not(:disabled)::after{animation:shine .6s}
.btn.ghost{background:#1A1730;color:var(--c);box-shadow:inset 0 -4px 0 var(--c)}
.panel{position:relative;padding:16px 20px 16px 26px;background:linear-gradient(135deg,rgba(38,33,66,.9),rgba(18,16,34,.9));animation:rise .5s both;
 clip-path:polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,20px 100%,0 calc(100% - 20px))}
.panel::before{content:"";position:absolute;left:0;top:0;bottom:0;width:7px;background:var(--c);transform:skewX(-8deg);transform-origin:top}
.panel h3{margin:0 0 4px;font:700 22px 'Barlow Condensed',sans-serif;letter-spacing:.06em;text-transform:uppercase;display:flex;align-items:center;gap:10px}
.panel p{margin:0;color:#A39EC0;line-height:1.4}
.dot{width:10px;height:10px;border-radius:50%;background:#4a456a;display:inline-block}
.dot.on{background:#22F5D2;box-shadow:0 0 0 0 #22F5D2;animation:ring 1.6s infinite}
.hero{display:flex;align-items:center;gap:22px;animation:rise .6s both}
.hero small{font:700 18px 'Barlow Condensed',sans-serif;letter-spacing:.2em;color:#A39EC0;text-transform:uppercase}
.elo{font:italic 88px/1 Anton,Impact,sans-serif;background:linear-gradient(180deg,#fff,#B7AEFF);-webkit-background-clip:text;background-clip:text;color:transparent}
.rankname{font:700 26px 'Barlow Condensed',sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#FFC83D}
.tagline{font:italic 44px/1 Anton,Impact,sans-serif;margin:0;text-transform:uppercase}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:10px}
.stat{padding:12px 14px;background:rgba(30,26,52,.8);clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%);animation:rise .5s both}
.stat b{display:block;font:32px Anton,Impact,sans-serif}.stat span{font:700 13px 'Barlow Condensed',sans-serif;letter-spacing:.15em;color:#A39EC0;text-transform:uppercase}
.lb{display:flex;align-items:center;gap:14px;padding:10px 18px;background:rgba(26,23,48,.85);border-left:6px solid var(--c);animation:rise .5s both;clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}
.lb .pos{font:italic 38px Anton,Impact,sans-serif;width:54px;color:var(--c)}.lb .who{flex:1}.lb .who b{font:700 22px 'Barlow Condensed',sans-serif;letter-spacing:.05em;text-transform:uppercase}
.lb .who small{display:block;color:#A39EC0}.lb .pts{font:26px Anton,Impact,sans-serif}
.vs{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.side{flex:1;display:flex;flex-direction:column;gap:2px}.side.them{align-items:flex-end;text-align:right}
.side b{font:700 20px 'Barlow Condensed',sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--c)}
.score{font:italic 86px/1 Anton,Impact,sans-serif;color:var(--c);text-shadow:0 0 30px var(--c)}
.pips{display:flex;gap:6px}.pip{width:22px;height:8px;background:#2a2646;transform:skewX(-20deg)}.pip.on{background:var(--c);box-shadow:0 0 10px var(--c)}
.mid{text-align:center}.mid small{display:block;font:700 14px 'Barlow Condensed',sans-serif;letter-spacing:.3em;color:#A39EC0}.mid strong{font:44px Anton,Impact,sans-serif}
.moves{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:14px 0}
.move{position:relative;cursor:pointer;border:0;padding:18px 6px 12px;color:#F4F1FF;background:linear-gradient(160deg,#2A2550,#14122A);font:italic 700 20px 'Barlow Condensed',sans-serif;letter-spacing:.12em;text-transform:uppercase;
 clip-path:polygon(0 12px,12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%);transition:transform .15s,background .15s;animation:rise .5s both}
.move:nth-child(2){animation-delay:.08s}.move:nth-child(3){animation-delay:.16s}
.move:hover:not(:disabled){transform:translateY(-8px) rotate(-1.5deg);background:linear-gradient(160deg,#3b3380,#1b1740)}
.move svg{display:block;margin:0 auto 6px;width:84px;height:84px;color:#22F5D2;filter:drop-shadow(0 0 8px currentColor)}
.move.locked{background:#22F5D2;color:#0A0912;animation:pulse 1s infinite}.move.locked svg{color:#0A0912;filter:none}.move.dim{opacity:.3}
.arena{position:relative;height:300px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.fighter{position:absolute;width:150px;height:150px}.fighter.l{left:6%;color:#22F5D2;animation:slideL .55s cubic-bezier(.2,.9,.3,1.1) both}
.fighter.r{right:6%;color:#FF3B5C;animation:slideR .55s cubic-bezier(.2,.9,.3,1.1) both}.fighter svg{width:100%;height:100%;filter:drop-shadow(0 0 16px currentColor)}
.flash{position:absolute;inset:0;background:#fff;opacity:0;animation:flash 1.3s both;mix-blend-mode:overlay}
.verdict{position:absolute;font:italic 82px Anton,Impact,sans-serif;text-transform:uppercase;animation:stamp 1.1s both;text-shadow:0 0 30px currentColor;-webkit-text-stroke:2px #0A0912}
.verdict.win{color:#22F5D2}.verdict.lose{color:#FF3B5C}.verdict.draw{color:#FFC83D}
.shake{animation:shake .4s}
.radar{position:relative;width:150px;height:150px;margin:10px auto}.radar i{position:absolute;inset:0;border:3px solid #22F5D2;border-radius:50%;animation:ring 2s infinite}.radar i:nth-child(2){animation-delay:.66s}.radar i:nth-child(3){animation-delay:1.33s}
.code{font:italic 76px Anton,Impact,sans-serif;letter-spacing:.12em;text-align:center;background:linear-gradient(100deg,#22F5D2,#7A5CFF);-webkit-background-clip:text;background-clip:text;color:transparent}
.result{position:relative;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:stretch}
.result h1{margin:0;font:italic 92px/1 Anton,Impact,sans-serif;text-transform:uppercase;animation:stamp .9s both}
.result.won h1{color:#FFC83D;text-shadow:0 0 40px #FFC83D}.result.lost h1{color:#7a7498}
.delta{font:48px Anton,Impact,sans-serif;margin:0}
.confetti i{position:fixed;top:0;left:var(--l);width:9px;height:16px;background:hsl(var(--h) 95% 60%);animation:fall 2.6s var(--d) ease-in both;z-index:50;pointer-events:none}
.cam{width:100%;clip-path:polygon(0 0,calc(100% - 22px) 0,100% 22px,100% 100%,0 100%);transform:scaleX(-1)}
.overlay{position:fixed;inset:0;z-index:100;display:flex;align-items:center;justify-content:center;background:rgba(5,4,12,.8);padding:20px}
.overlay .panel{width:100%;max-width:420px;display:flex;flex-direction:column;gap:14px}
.mute{position:fixed;top:12px;right:12px;z-index:60;background:#1A1730;border:0;color:#22F5D2;width:38px;height:38px;cursor:pointer;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.mute svg{width:20px;height:20px}
.badge{filter:drop-shadow(0 0 14px var(--c));animation:pulse 3s ease-in-out infinite}
@media(max-width:480px){.score{font-size:64px}.elo{font-size:64px}.verdict{font-size:56px}.result h1{font-size:64px}.fighter{width:110px;height:110px}.code{font-size:56px}}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-delay:0s!important}}
`;
