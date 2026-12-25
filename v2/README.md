# Historia Scientiarum v2 — moteur de jeu générique
La version V2 n'inclut plus l'ancien deck. Le catalogue est vide en attendant la définition du premier nouveau deck. La version GitHub Pages précédente reste inchangée sur main.

## Démarrage
Node.js 22+ (aucune dépendance externe).
```sh
cd v2
npm test
npm start
```
Ouvrir http://localhost:3000. Il est possible de créer un compte mais aucune partie ne peut être lancée tant que le premier deck n'est pas publié. Pour un hébergement public, déployer ce serveur Node derrière HTTPS, définir COOKIE_SECURE=1, configurer PORT et un DATA_DIR persistant non public. Un seul processus serveur doit écrire dans ce répertoire. Ne pas publier le dossier data/ : il contient comptes, sessions et parties. GitHub Pages seul ne peut pas exécuter ce backend. Aucun déploiement public inclus.

## Règles centrales
- 1 000 PV par joueur ; victoire à 0 PV adverse ou 3 éliminations adverses.
- Deux piles séparées : personnages et cartes ordinaires. Un personnage initial aléatoire ; 4 cartes initiales (paramètre hérité à confirmer).
- 3 personnages, 3 équipements par personnage, 1 droit de pioche par personnage au début du tour.
- Pas de plafond de cartes en main durant le tour : les effets et la pioche peuvent dépasser 10. Pour finir son tour, le joueur doit jouer ou défausser les cartes excédentaires.
- Un recrutement volontaire par tour si le joueur n'a pas plus de personnages que son adversaire.
- Retrait volontaire sans point d'élimination ; les équipements et compétences stockées rejoignent la défausse ; le personnage retourne à la pile aléatoire.
- Le dernier personnage est immédiatement remplacé. Son retrait volontaire consomme le recrutement du tour ; un remplacement forcé par une compétence n'a pas cette restriction.
- Mélange de la défausse lorsque la pioche est vide.
- Aucun système de personnage : une compétence requiert par défaut un personnage du même deck. Les exceptions peuvent être définies explicitement (allowedHeroDecks). La règle de compatibilité des équipements reste à définir.
- Les cartes et règles particulières des anciens decks ne font pas partie des règles centrales.
- Les récupérations d'une compétence stockée utilisent par défaut un droit de pioche ; un deck peut définir une exception.

## Déclarer un nouveau deck
Le catalogue dans public/cards.mjs expose registerDeck({id,name,heroes,equipment,actions}). Chaque identifiant de carte est unique et les définitions acceptent le nom, le nombre d'exemplaires (copies) et les propriétés nécessaires à la carte. Les actions génériques savent infliger des dégâts aux joueurs, soigner, piocher, éliminer un personnage et stocker une compétence. Les nouvelles mécaniques spécifiques doivent être implémentées et testées au moment de concevoir le deck.
Le brouillon Augustin (2 personnages, 2 équipements) est saisi dans deckDrafts ; il n’est pas publié tant que ses compétences ne sont pas définies.
Le catalogue accepte 2–3 decks distincts. Un deck seul est possible uniquement pendant les tests du premier deck, avant l'arrivée d'un second deck. Les decks fictifs d'engine.test.mjs ne sont pas publiés.
Les anciennes parties contenant un deck retiré ne sont plus accessibles, mais les comptes et leurs anciennes données ne sont pas supprimés.

Le bot est heuristique. La persistance JSON est adaptée à un prototype mono-instance ; avant une ouverture au public, prévoir une base transactionnelle, une politique de récupération de compte, sauvegardes, modération et vérifications de sécurité.
