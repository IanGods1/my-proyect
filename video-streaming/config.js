// Precios tomados de streaming.guatemalaplay.com. Si cambian, edita aquí y ejecuta: node render.js
// Ojo: la voz (audio.m4a) también dice los precios.
window.CFG={
 servicios:[
  {n:"Netflix",    p:"Q50",de:false,nota:"Perfil privado con PIN",c:"#ff4a55",a:"#5e0710",b:"#d81f2c",k:"telon"},
  {n:"Disney+",    p:"Q35",de:true, nota:"3 meses por Q90",sub:"con ESPN",c:"#6d9bff",a:"#0a1550",b:"#2c4fd0",k:"cielo"},
  {n:"HBO Max",    p:"Q25",de:true, nota:"3 meses por Q65",c:"#b07cff",a:"#1f0a4d",b:"#6d2be0",k:"ondas"},
  {n:"Prime Video",p:"Q25",de:true, nota:"3 meses por Q65",c:"#3fd0e8",a:"#04303f",b:"#0f93b5",k:"mar"}],
 pasos:["Elija su servicio","Haga su pago","Reciba por WhatsApp"],
 web:"streaming.guatemalaplay.com", boton:"Responda a este estado",
 legal:"Marcas de sus respectivos dueños. GuatemalaPlay no está afiliado a ellas."
};
