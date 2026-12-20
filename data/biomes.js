function biome(ground,leaves,fog,portal,light){
 return {ground,leaves:leaves.split(' '),fog,portal,light}
}
const BIOMES={
 village:biome('#80b663','#207569 #268570 #56a975','#b4dbea','#37fce7','#ffe2b1'),
 meadow:biome('#bbbe5c','#a05747 #d57a38 #ffb844','#ffd4b5','#ffbf44','#ffdc9f'),
 forest:biome('#529263','#17524e #19655a #78ab5c','#8ad7c0','#52ffaa','#f7ffcf'),
 sky:biome('#97cada','#588cb1 #a7c7dd #ecfaff','#bddff6','#82baff','#fff7e8'),
 castle:biome('#9271a0','#633a79 #af659f #fea1bb','#efc0d4','#f593f9','#ffd7c6'),
 harbor:biome('#414977','#475889 #49669d #5488a5','#8174b3','#e475ff','#cbd6ff'),
 crystal:biome('#477191','#434584 #5866bf #7ecff2','#7aaee0','#63eeff','#c1eeff'),
 techtower:biome('#54587e','#33425d #435589 #65a4b5','#6673a7','#ffdb59','#d2eaff'),
 volcano:biome('#67454a','#6a2a3b #a64341 #ef7334','#d87366','#ff6e2b','#ff997a'),
 throne:biome('#573884','#422460 #723896 #9960ca','#8564ba','#ffc445','#ffe2fd')
};
