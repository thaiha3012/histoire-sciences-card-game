# Historia Scientiarum v2 — prototype serveur
Cette version est indépendante de la version GitHub Pages précédente. Elle ne modifie pas le duel WebRTC existant.

## Démarrage
Node.js 22+ (aucune dépendance externe).
```sh
cd v2
npm test
npm start
```
Ouvrir http://localhost:3000. Pour un hébergement public, déployer ce serveur Node derrière HTTPS, définir COOKIE_SECURE=1, configurer PORT et un DATA_DIR persistant non public. Un seul processus serveur doit écrire dans ce répertoire. Ne pas publier le dossier data/ : il contient comptes, sessions et parties. GitHub Pages seul ne peut pas exécuter ce backend. Il n'y a pas de déploiement public inclus.

## Règles centrales
- 1 000 PV par joueur, victoire à 0 PV adverse ou 3 éliminations adverses.
- Deux piles séparées : personnages et cartes ordinaires. Un personnage initial aléatoire, 4 cartes initiales (règle héritée).
- 3 personnages, 3 équipements par personnage, 10 cartes en main, 1 droit de pioche par personnage au début du tour.
- Un recrutement volontaire par tour si le joueur n'a pas plus de personnages que son adversaire.
- Retrait volontaire sans point d'élimination ; les équipements et compétences stockées rejoignent la défausse ; le personnage retourne à la pile aléatoire.
- Le dernier personnage est immédiatement remplacé. Pour éviter les rerolls infinis, son retrait volontaire consomme le recrutement du tour ; un remplacement forcé par une compétence n'a pas cette restriction.
- Mélange de la défausse lorsque la pioche est vide. En cas d'effet qui donne plus de cartes que la capacité de main, l'excédent est défaussé ; les récupérations volontaires qui dépasseraient la capacité sont bloquées.
- Le catalogue autorise 2–3 decks distincts ; avec le seul deck Historia actuellement disponible, 1 deck est autorisé en mode prototype. Ajouter des entrées au catalogue dans public/cards.mjs ; les identifiants de carte doivent être uniques entre decks sauf réutilisation volontaire.

## Compatibilité du deck historique
Les dégâts et soins visent désormais les PV des joueurs. Les cibles personnages sont conservées pour les restrictions, équipements et combos qui les référencent. Il n'y a pas encore de carte d'élimination définitive dans le deck fourni. Le moteur supporte les descripteurs de compétence removeHero:true (et excludeHero:true si une règle de deck l'exige). 
Les compétences « Originalité de l’organisation » et « De la pratique à la théorie » sont désactivées en attente de nouvelles règles. Le bonus historique de Tycho Brahe recherchant Kepler dans la pioche est également suspendu : les personnages n'y figurent plus. Les anciens raccourcis d'emplacements d'équipement sont retirés au profit de la limite stricte de trois. Ces adaptations restent à valider avec le concepteur.
Le bot est heuristique et ne joue pas encore toutes les combinaisons. La persistance JSON est adaptée à un prototype mono-instance ; avant une ouverture au public, prévoir une base transactionnelle, une politique de récupération de compte, sauvegardes, modération et vérifications de sécurité. 
