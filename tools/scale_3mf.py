import zipfile,sys,re
src,dst,s,lh=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4]
zi=zipfile.ZipFile(src);zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
for it in zi.infolist():
    b=zi.read(it.filename)
    if it.filename=='3D/3dmodel.model':
        b=b.decode().replace('transform="1 0 0 0 1 0 0 0 1 128 128 0"',f'transform="{s} 0 0 0 {s} 0 0 0 {s} 128 128 0"').encode()
    if it.filename=='Metadata/project_settings.config':
        b=re.sub(rb'"layer_height":"[\d.]+"',b'"layer_height":"'+lh.encode()+b'"',b)
    zo.writestr(it,b)
zo.close()
