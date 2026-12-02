const {Resvg}=require('@resvg/resvg-js');const fs=require('fs');// uso: node tools/brand/render.js <pasta da marca>
const O=(process.argv[2]||require('path').join(__dirname,'..','..','brand'))+'/';
const png=(svgFile,out,width)=>{const r=new Resvg(fs.readFileSync(O+svgFile,'utf8'),{fitTo:{mode:'width',value:width}});fs.writeFileSync(O+out,r.render().asPng())};
png('favicon-simple.svg','favicon-16.png',16);
png('favicon.svg','favicon-32.png',32);png('favicon.svg','favicon-48.png',48);
png('marcopolo-mark.svg','apple-touch-icon.png',180);png('marcopolo-mark.svg','icon-192.png',192);png('marcopolo-mark.svg','icon-512.png',512);
png('icon-maskable.svg','icon-maskable-512.png',512);png('icon-maskable.svg','icon-maskable-192.png',192);
png('marcopolo-logo.svg','marcopolo-logo.png',1200);png('marcopolo-logo-dark.svg','marcopolo-logo-dark.png',1200);
png('marcopolo-logo-stacked.svg','marcopolo-logo-stacked.png',800);
console.log('png ok');
