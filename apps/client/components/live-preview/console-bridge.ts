// The iframe has an opaque origin; the parent verifies event.source instead.
export const CONSOLE_BRIDGE = `<script>(() => {
 const send = (level, values) => parent.postMessage({type:'codex-preview-console',level,text:values.map(value => {try{return typeof value === 'string' ? value : JSON.stringify(value)}catch{return String(value)}}).join(' ').slice(0,4000)}, '*');
 for (const level of ['log','warn','error']) { const original=console[level]; console[level]=(...values)=>{original.apply(console,values);send(level,values)}; }
 addEventListener('error', event => send('error',[event.message]));
 addEventListener('unhandledrejection', event => send('error',[String(event.reason)]));
})()</script>`;
