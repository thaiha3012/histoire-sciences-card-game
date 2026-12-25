export const SYS={MED:'Médecine',ASTRO:'Astronomie',PPL:'Philosophie / Méthodologie'};
export const C={CHAR:'Personnage',EQ:'Équipement',SK:'Compétence'};
export const characters={
 hippocrate:{name:'Hippocrate',sys:[SYS.MED],ancient:true},
 ptolemee:{name:'Claude Ptolémée',sys:[SYS.ASTRO,SYS.PPL],ancient:true},
 galien:{name:'Galien',sys:[SYS.MED],ancient:true},
 euclide:{name:'Euclide',sys:[SYS.PPL],ancient:true},
 copernic:{name:'Nicolas Copernic',sys:[SYS.ASTRO]},
 vesale:{name:'André Vésale',sys:[SYS.MED]},
 paracelse:{name:'Paracelse',sys:[SYS.MED]},
 brahe:{name:'Tycho Brahe',sys:[SYS.ASTRO]},
 kepler:{name:'Johannes Kepler',sys:[SYS.ASTRO]},
 galilee:{name:'Galilée',sys:[SYS.ASTRO,SYS.PPL]},
 bacon:{name:'Francis Bacon',sys:[SYS.PPL]},
 gilbert:{name:'William Gilbert',sys:[SYS.ASTRO,SYS.PPL]}
};
export const eq={
 serment:{name:'Le Serment',sys:[SYS.MED],knowledge:'Texte fondamental de déontologie médicale : utilité du malade, secret médical et devoirs du médecin.'},
 maladie:{name:'De la maladie sacrée',sys:[SYS.MED],knowledge:'Rupture avec l’explication religieuse de l’épilepsie au profit d’une approche naturaliste et rationnelle.'},
 nature:{name:"De la nature de l’homme",sys:[SYS.MED],knowledge:'Texte du Corpus hippocratique exposant la théorie des quatre humeurs.'},
 fabrica:{name:'De humani corporis fabrica',sys:[SYS.MED],knowledge:'Vésale fonde l’anatomie sur l’observation directe et la dissection du corps humain.'},
 bale:{name:'Cours de médecine chimique en allemand à Bâle',sys:[SYS.MED],knowledge:'Paracelse rompt avec l’usage exclusif du latin et élargit la circulation du savoir médical.'},
 almageste:{name:"L’Almageste / Composition mathématique",sys:[SYS.ASTRO,SYS.PPL],knowledge:'Synthèse ptoléméenne du cosmos géocentrique et de ses outils géométriques.'},
 revolutionibus:{name:'Des révolutions des orbes célestes',sys:[SYS.ASTRO],knowledge:'Copernic réorganise le cosmos autour du Soleil et attribue plusieurs mouvements à la Terre.'},
 uraniborg:{name:"Observatoire d’Uraniborg",sys:[SYS.ASTRO],knowledge:'Tycho Brahe construit à Hven un observatoire consacré à des mesures astronomiques d’une précision exceptionnelle.'},
 astronomia:{name:'Astronomia nova',sys:[SYS.ASTRO],knowledge:'Kepler y établit les deux premières lois du mouvement planétaire à partir notamment des données de Mars.'},
 harmonie:{name:'Harmonices Mundi',sys:[SYS.ASTRO],knowledge:'Kepler y formule notamment sa troisième loi et cherche une harmonie mathématique du cosmos.'},
 dioptrice:{name:'Dioptrice',sys:[SYS.ASTRO],knowledge:'Kepler construit une théorie optique de la réfraction et décrit la lunette à oculaire convergent.'},
 messager:{name:'Le Messager des étoiles',sys:[SYS.ASTRO],knowledge:'Galilée publie des observations télescopiques qui bouleversent l’image traditionnelle du ciel.'},
 saggiatore:{name:'Il Saggiatore',sys:[SYS.PPL],exclusiveGroup:'galileeMethod',knowledge:'Galilée défend une science de la nature mathématisée et critique les raisonnements purement verbaux.'},
 deuxsciences:{name:'Discours concernant deux sciences nouvelles',sys:[SYS.PPL],exclusiveGroup:'galileeMethod',knowledge:'Galilée systématise l’étude mathématique du mouvement et de la résistance des matériaux.'},
 dialogue:{name:'Dialogue sur les deux grands systèmes du monde',sys:[SYS.ASTRO],knowledge:'Galilée confronte les systèmes ptoléméen et copernicien dans une œuvre majeure du débat cosmologique.'},
 elements:{name:'Les Éléments',sys:[SYS.PPL],knowledge:'Euclide organise le savoir mathématique dans un système de définitions, postulats et démonstrations.'},
 novum:{name:'Novum Organum',sys:[SYS.PPL],knowledge:'Bacon propose une réforme de la méthode scientifique fondée sur l’observation, l’expérience et l’induction.'},
 magnete:{name:'De Magnete',sys:[SYS.ASTRO,SYS.PPL],knowledge:'Gilbert étudie expérimentalement le magnétisme terrestre et critique la spéculation fondée sur l’autorité livresque.'}
};
export const skills={
 epilepsie:{name:'Épilepsie',sys:[SYS.MED],reaction:'nonMed',store:'maladie',knowledge:'Hippocrate refuse d’expliquer l’épilepsie par une punition divine et lui cherche une cause naturelle.',effect:'Annule une compétence non médicale qui vous attaque.'},
 utile:{name:'Être utile, ou ne pas nuire',sys:[SYS.MED],store:'serment',knowledge:'Principe hippocratique : agir pour l’utilité du malade et éviter de lui nuire.',effect:'Un personnage ciblé ne peut pas infliger de dégâts à son prochain tour.'},
 sang:{name:'Théorie des humeurs — Sang',sys:[SYS.MED],store:'nature',knowledge:'Le sang est une des quatre humeurs et prédomine particulièrement au printemps.',heal:30},
 phlegme:{name:'Théorie des humeurs — Phlegme',sys:[SYS.MED],store:'nature',knowledge:'Le phlegme est l’humeur froide, particulièrement associée à l’hiver.',effect:'Gèle un personnage pendant un tour.'},
 bilejaune:{name:'Théorie des humeurs — Bile jaune',sys:[SYS.MED],store:'nature',knowledge:'La bile jaune devient particulièrement dominante pendant l’été.',damage:30},
 bilenoire:{name:'Théorie des humeurs — Bile noire',sys:[SYS.MED],store:'nature',knowledge:'La bile noire est particulièrement associée à l’automne.',damage:50},
 bonmedecin:{name:'Un bon médecin doit être philosophe',sys:[SYS.MED],knowledge:'Chez Galien, la médecine accomplie suppose une formation philosophique.',effect:'Un personnage de Médecine peut utiliser toutes les disciplines pendant ce tour ; permanent sur Galien.'},
 vivisection:{name:'Vivisection',sys:[SYS.MED],knowledge:'Galien étudie anatomie et physiologie par la dissection et la vivisection animales.',damage:30},
 dissection:{name:'Dissection de cadavres humains',sys:[SYS.MED],store:'fabrica',knowledge:'Vésale privilégie l’observation et la dissection du corps humain contre la simple répétition des autorités antiques.',damage:50},
 horsacademie:{name:'Sortir la médecine du cadre académique',sys:[SYS.MED],store:'bale',knowledge:'Le choix du vernaculaire chez Paracelse symbolise une rupture avec le monopole savant du latin.',effect:'Un personnage quelconque peut utiliser les compétences de Médecine pendant ce tour.'},
 microcosme:{name:'Microcosme – Macrocosme',sys:[SYS.MED],store:'bale',knowledge:'Paracelse conçoit le corps humain comme un microcosme correspondant au macrocosme.',effect:'Double les dégâts de la prochaine compétence offensive.'},
 iatrochimie:{name:'Iatrochimie',sys:[SYS.MED],store:'bale',knowledge:'Pour Paracelse, l’alchimie doit servir à préparer des remèdes plutôt qu’à rechercher seulement la transmutation des métaux.',heal:20},
 autodafe:{name:'Autodafé',sys:[SYS.MED],store:'bale',knowledge:'Paracelse manifeste publiquement son rejet de l’autorité de Galien et d’Avicenne.',damage:100,onlyTarget:'galien'},
 epicycle:{name:'Épicycle',sys:[SYS.ASTRO],store:'almageste',knowledge:'Petit cercle dont le centre se déplace sur un déférent dans la géométrie planétaire ptoléméenne.',damage:20},
 deferent:{name:'Déférent',sys:[SYS.ASTRO],store:'almageste',knowledge:'Grand cercle portant le centre de l’épicycle dans le modèle ptoléméen.',damage:20},
 excentrique:{name:'Excentrique',sys:[SYS.ASTRO],store:'almageste',knowledge:'Cercle dont le centre ne coïncide pas avec celui de la Terre afin de modéliser l’irrégularité apparente des mouvements.',damage:20},
 equant:{name:'Équant',sys:[SYS.ASTRO],store:'almageste',knowledge:'Point géométrique depuis lequel le mouvement angulaire d’une planète est traité comme uniforme.',damage:20},
 theologie:{name:'Philosophie théorique — Théologie',sys:[SYS.PPL],store:'almageste',knowledge:'Elle porte sur le divin, invisible et immuable ; elle demeure conjecturale parce que son objet échappe à l’observation.',effect:'Prenez au hasard une carte dans la main d’un adversaire.'},
 physique:{name:'Philosophie théorique — Physique',sys:[SYS.PPL],store:'almageste',knowledge:'Elle étudie la matière sensible et changeante ; elle reste conjecturale en raison de son instabilité.',effect:'Prenez au hasard une carte dans la main d’un adversaire.'},
 mathematique:{name:'Philosophie théorique — Mathématique',sys:[SYS.PPL],store:'almageste',knowledge:'La démonstration mathématique est pour Ptolémée solide et indubitable.',effect:'Nommez une carte : si l’adversaire la possède, il doit vous en donner un exemplaire.'},
 diurne:{name:'Révolution diurne',sys:[SYS.ASTRO],store:'revolutionibus',knowledge:'La rotation quotidienne de la Terre explique le mouvement apparent journalier du ciel.',damage:30,copernicAttack:true},
 annuel:{name:'Mouvement annuel du centre',sys:[SYS.ASTRO],store:'revolutionibus',knowledge:'Le centre de la Terre accomplit une révolution annuelle autour du Soleil.',damage:50,copernicAttack:true},
 declinaison:{name:'Mouvement de déclinaison',sys:[SYS.ASTRO],store:'revolutionibus',knowledge:'Copernic introduit un troisième mouvement afin de rendre compte de l’orientation de l’axe terrestre pendant la révolution annuelle.',damage:70,copernicAttack:true},
 osiander:{name:"Préface d’Osiander",sys:[SYS.ASTRO],store:'revolutionibus',knowledge:'La préface présente l’héliocentrisme comme une hypothèse mathématique utile au calcul, sans exiger qu’elle soit vraie ou vraisemblable.',effect:'La prochaine compétence jouée revient dans votre main après résolution.'},
 critiqueP:{name:'Insuffisances du système de Ptolémée',sys:[SYS.ASTRO],reaction:'ptolemee',knowledge:'Le système ptoléméen accumule les dispositifs géométriques et manque d’unité harmonieuse.',effect:'Annule une compétence de Ptolémée.'},
 critiqueC:{name:'Insuffisances du système de Copernic',sys:[SYS.ASTRO],reaction:'copernic',knowledge:'La mobilité d’une Terre lourde paraît difficilement compatible avec la physique aristotélicienne de l’époque.',effect:'Annule une compétence de Copernic.'},
 obstacle:{name:'Obstacle théologique',sys:[SYS.ASTRO],reaction:'any',knowledge:'Le mouvement de la Terre peut entrer en conflit avec certaines lectures de l’Écriture ; le modèle de Brahe évite cette difficulté.',effect:'Annule n’importe quelle compétence.'},
 supernova:{name:'Supernova de 1572',sys:[SYS.ASTRO],store:'uraniborg',knowledge:'La nouvelle étoile de 1572 fragilise l’idée d’un ciel supralunaire parfaitement immuable.',damage:70},
 comete:{name:'Comète de 1577',sys:[SYS.ASTRO],store:'uraniborg',knowledge:'La comète de 1577 est située au-delà de la sphère lunaire, ce qui fragilise l’idée de sphères célestes solides.',damage:90},
 kepler1:{name:'Première loi de Kepler',sys:[SYS.ASTRO],store:'astronomia',knowledge:'Les planètes décrivent des ellipses dont le Soleil occupe l’un des foyers.',damage:100},
 kepler2:{name:'Deuxième loi de Kepler',sys:[SYS.ASTRO],store:'astronomia',knowledge:'Le rayon Soleil-planète balaie des aires égales en des temps égaux.',damage:110},
 kepler3:{name:'Troisième loi de Kepler',sys:[SYS.ASTRO],store:'harmonie',knowledge:'Le carré de la période orbitale est proportionnel au cube de la distance moyenne au Soleil.',damage:120},
 convexe:{name:'Oculaire convexe',sys:[SYS.ASTRO],store:'dioptrice',knowledge:'Kepler fonde une optique de la réfraction et décrit une lunette utilisant un oculaire convergent.',damage:50},
 montagnes:{name:'Montagnes dans la Lune',sys:[SYS.ASTRO],store:'messager',knowledge:'Les reliefs lunaires montrent que la Lune n’est pas une sphère céleste parfaitement lisse.',damage:70},
 satellites:{name:'Satellites de Jupiter',sys:[SYS.ASTRO],store:'messager',knowledge:'Les satellites de Jupiter montrent que tous les astres ne tournent pas autour de la Terre.',damage:70},
 hypothetico:{name:'Méthode hypothético-déductive',sys:[SYS.PPL],storeAny:['saggiatore','deuxsciences'],reaction:'inductive',knowledge:'Galilée mathématise les phénomènes et raisonne à partir d’hypothèses, de déductions et d’idéalisations.',damage:150},
 taches:{name:'Taches du Soleil',sys:[SYS.ASTRO],store:'dialogue',knowledge:'Les taches solaires contribuent à remettre en cause l’idée d’un ciel parfaitement incorruptible.',damage:70},
 concave:{name:'Oculaire concave',sys:[SYS.ASTRO],knowledge:'Galilée améliore empiriquement la lunette par tâtonnements successifs ; son oculaire est divergent.',randomVolley:true,effect:'Trois frappes aléatoires de 30 dégâts. Si au moins deux frappes touchent la même cible, répétez jusqu’à obtenir trois cibles différentes.'},
 transmission:{name:'Histoire de la transmission des textes',sys:[SYS.PPL],store:'elements',knowledge:'Les Éléments nous sont parvenus par une longue tradition de copies, traductions et éditions qui ont pu introduire variantes et commentaires.',scalingHistory:true},
 organisation:{name:"Originalité de l’organisation",sys:[SYS.PPL],store:'elements',knowledge:'L’apport majeur d’Euclide réside dans l’organisation cohérente et démonstrative de savoirs mathématiques largement hérités.',effect:'La prochaine attaque non aléatoire peut répartir librement ses dégâts entre plusieurs cibles.'},
 theorie:{name:'De la pratique à la théorie',sys:[SYS.PPL],store:'elements',reaction:'redirect',knowledge:'La géométrie issue de pratiques concrètes devient chez Euclide une science abstraite organisée par définitions et démonstrations.',effect:'Transférez tous les dégâts destinés à un de vos personnages vers un autre de vos personnages.'},
 inductive:{name:'Méthode inductive',sys:[SYS.PPL],store:'novum',knowledge:'Bacon procède du particulier au général : observations et expériences servent à construire progressivement des règles générales.',dynamicDamage:'missingHP'},
 terrella:{name:'Terrella',sys:[SYS.ASTRO],store:'magnete',knowledge:'Gilbert modélise la Terre comme un immense aimant ; cette analogie magnétique influencera Kepler.',dynamicDamage:'astroEquip'},
 vrais:{name:'Vrais philosophes',sys:[SYS.PPL],store:'magnete',knowledge:'Gilbert oppose les vrais philosophes, qui interrogent directement la nature, aux spéculations fondées sur l’autorité des livres.',dynamicDamage:'pplEquip'}
};
export const BALANCE={
 // 1 exemplaire des équipements et personnages modernes ; plusieurs exemplaires des compétences fondamentales.
 copies:{
  epilepsie:2,utile:2,sang:2,phlegme:2,bilejaune:2,bilenoire:2,bonmedecin:1,vivisection:2,dissection:2,horsacademie:1,microcosme:1,iatrochimie:2,autodafe:1,
  epicycle:2,deferent:2,excentrique:2,equant:2,theologie:1,physique:1,mathematique:1,
  diurne:2,annuel:2,declinaison:2,osiander:1,critiqueP:1,critiqueC:1,obstacle:1,supernova:1,comete:1,
  kepler1:1,kepler2:1,kepler3:1,convexe:1,montagnes:1,satellites:1,hypothetico:1,taches:1,concave:1,
  transmission:2,organisation:1,theorie:1,inductive:2,terrella:2,vrais:2
 }
};

// Additional decks can register unique IDs and custom effect descriptors.
export const decks = {historia:{name:'Historia Scientiarum',heroes:Object.keys(characters),equipment:Object.keys(eq),skills:BALANCE.copies}};
export function cardName(card){return (card.kind===C.CHAR?characters:card.kind===C.EQ?eq:skills)[card.id].name;}
export const pendingRedesign = ['organisation','theorie'];
