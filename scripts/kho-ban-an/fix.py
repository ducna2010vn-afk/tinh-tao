import sys
p=sys.argv[1]; s=open(p).read(); a=sys.argv[2:]
for i in range(0,len(a),2):
    o,n='"'+a[i]+'"','"'+a[i+1]+'"'
    assert s.count(o)==1,(o,s.count(o)); s=s.replace(o,n)
open(p,'w').write(s)
