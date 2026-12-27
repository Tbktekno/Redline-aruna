import base64
s=open('layout').read().replace('CODE',open('bundle').read())
for k,f in zip(['ORANGECAR','BLUECAR','NYCDATA','FONT','SKYDATA','ROADDATA','VEYRONDATA','SMALLDATA'],['p1.jpg','eb.jpg','nyc.gz','font.ttf','light.jpg','road.jpg','indexed.gz','small.gz']):s=s.replace(k,base64.b64encode(open(f,'rb').read()).decode())
for name in 'idle power wind skid city track crash nitro'.split():
 s=s.replace('SFX_'+name.upper(),base64.b64encode(open('audiofx/'+name+'.loop.wav','rb').read()).decode())
open('Redline.html','w').write(s+'<!--'+open('license').read()+open('node_modules/three/LICENSE').read()+'-->')
