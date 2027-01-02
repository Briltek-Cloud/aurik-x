// Styles for the Exploration stage (brand: black #121211, gold #E8B23A, white).
export const EXPLORE_CSS = `
#xp .xbrand{margin:0;font:800 14px Georgia,serif;color:#E8B23A;letter-spacing:3px}
#xCode{width:100%;height:44px;background:#1F1E1A;color:#F5F1E6;border:1px solid #3A372F;border-radius:12px;padding:0 12px;font:15px Inter,Arial,sans-serif;user-select:text;text-transform:uppercase}
#xTop{position:fixed;top:max(10px,env(safe-area-inset-top));left:12px;right:72px;display:flex;gap:6px;flex-wrap:wrap;z-index:6;pointer-events:none}
.xchip{background:#121211e0;border:1px solid #3A372F;border-radius:12px;padding:6px 11px;color:#F5F1E6;font-family:Inter,Arial,sans-serif;text-align:left;pointer-events:auto}
.xchip span{display:block;font-size:11px;color:#C9C3B4}.xchip b{font-size:16px;color:#E8B23A}
.xchip.brand b{font:700 18px Georgia,serif;letter-spacing:1px}.xchip.brand{display:flex;gap:10px;align-items:center}.xchip.brand span{font-size:13px}
.xchip.warn{border-color:#F08A3C}.xchip.warn b{color:#F08A3C}.xchip.code{cursor:pointer}.xchip.code b{font-size:13px;letter-spacing:.5px;color:#F5F1E6}
#xSide{position:fixed;left:12px;top:86px;bottom:64px;width:360px;overflow:auto;background:#121211ee;border:1px solid #3A372F;border-radius:18px;padding:12px 14px;z-index:5;font-family:Inter,Arial,sans-serif}
#xTabs{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
#xTabs button{flex:1 1 30%;height:34px;border-radius:10px;border:1px solid #3A372F;background:#1F1E1A;color:#F5F1E6;font:600 12px Inter,Arial,sans-serif;cursor:pointer}
#xTabs button.sel{background:#E8B23A;color:#121211;border-color:#E8B23A}
.xchal{display:block;width:100%;font-size:12px;color:#F08A3C;margin-top:2px}
#xBody h3{margin:6px 0 8px;font:700 18px Georgia,serif;color:#F5F1E6}#xBody p{font-size:14px;line-height:1.45;margin:6px 0}
.xbtn{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border-radius:12px;border:1px solid #8A6410;background:#1F1E1A;color:#F5F1E6;font:14px Inter,Arial,sans-serif;cursor:pointer}
.xbtn b{display:block;font-size:14px}.xbtn small{display:block;color:#C9C3B4;font-size:12px;margin-top:2px;line-height:1.35}
.xbtn:hover:not(:disabled){border-color:#E8B23A}.xbtn:disabled{opacity:.6;border-color:#3A372F;cursor:default}.xbtn.ghosty{border-color:#3A372F}
.xhint{background:#2A2310;border:1px solid #8A6410;border-radius:10px;padding:8px 10px;color:#F5E3B5!important;font-size:13px!important}
#xp .pick.wrap{flex-wrap:wrap}#xp .pick.wrap button{flex:1 1 45%;height:auto;min-height:40px;padding:6px}#xp .pick.col{flex-direction:column}#xp .pick.col button{flex:none;text-align:left;padding:8px 12px}
#xCell{border-top:1px solid #2A2924;margin-top:10px;padding-top:8px}#xCell h4{margin:2px 0 6px;color:#E8B23A;font-size:13px;letter-spacing:1.5px;text-transform:uppercase}
#xCell .grid{margin:6px 0}#xCell .grid b{font-size:14px}
.xtags{margin:4px 0}.xtags em{font-style:normal;font-size:12px;background:#2A2924;border-radius:999px;padding:3px 9px;margin-right:4px;color:#F5F1E6}
.xlog{display:flex;align-items:flex-end;gap:2px;height:60px;background:#1F1E1A;border-radius:8px;padding:4px}.xlog i{flex:1;border-radius:2px;min-height:3px}
#xLayers{position:fixed;left:384px;bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:6px;flex-wrap:wrap;z-index:5}
#xLayers button{height:38px;padding:0 12px;border-radius:10px;border:1px solid #3A372F;background:#121211e0;color:#F5F1E6;font:600 13px Inter,Arial,sans-serif;cursor:pointer}
#xLayers button.sel{background:#E8B23A;color:#121211;border-color:#E8B23A}#xLayers button:disabled{opacity:.5}
#xToast{position:fixed;left:50%;top:92px;transform:translate(-50%,-20px);opacity:0;transition:.25s;background:#121211f2;border:1px solid #E8B23A;border-radius:12px;padding:10px 16px;max-width:min(520px,90vw);font:600 14px Inter,Arial,sans-serif;z-index:20;pointer-events:none}
#xToast.on{opacity:1;transform:translate(-50%,0)}#xToast.warn{border-color:#F08A3C;color:#FFD2B0}
#xEvTag{font-size:12px;letter-spacing:2px;color:#E8B23A;font-weight:700;text-transform:uppercase}#xEvent{z-index:30}#xReport{z-index:30}#xEvent li{margin:6px 0;font-size:14px}
.xskill{display:grid;grid-template-columns:1fr auto;gap:2px 10px;background:#2A2310;border:1px solid #E8B23A;border-radius:14px;padding:12px 14px;margin:10px 0}
.xskill span{font-size:12px;letter-spacing:1.5px;color:#E8B23A;font-weight:700}.xskill b{grid-row:span 2;font-size:28px;color:#E8B23A;align-self:center}.xskill em{font-style:normal;font-weight:800;color:#F5F1E6}.xskill small{color:#C9C3B4;grid-column:1}
.pb{font-size:14px;background:#E8B23A;color:#121211;border-radius:999px;padding:3px 10px;vertical-align:middle}
@media (max-width:760px){
  #xTop{right:64px;gap:4px}.xchip{padding:4px 8px}.xchip b{font-size:13px}.xchip span{font-size:10px}.xchip.brand span{display:none}.xchip.code{display:none}
  #xSide{left:8px;right:8px;top:auto;bottom:max(8px,env(safe-area-inset-bottom));width:auto;max-height:46vh;padding:10px 12px}
  #xTabs button{flex:1 1 30%;height:30px;font-size:11px}
  #xLayers{left:8px;right:8px;bottom:calc(46vh + 16px);flex-wrap:nowrap;overflow-x:auto}#xLayers button{height:32px;padding:0 9px;font-size:12px;flex:none}
  #xToast{top:70px}
}`;
