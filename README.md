# POE2 Assistant

Assistant Path of Exile 2 pour auditer un personnage, comparer des builds,
mesurer des upgrades et estimer des objets. Il reprend l'organisation de
[POE1 Assistant](https://github.com/MatthieuEdelmann/poe1assistant) avec des
instructions et un moteur dédiés à PoE2.

- Calculs : [Path of Building PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2)
  via [hetri-courses/pob2-mcp](https://github.com/hetri-courses/pob2-mcp).
- Wiki et mécaniques : [PoE2DB](https://poe2db.tw/us/), la base PoEDB pour PoE2.
- Builds et économie : [poe.ninja en mode PoE2](https://poe.ninja/poe2/).
- Annonces d'objets : [trade officiel PoE2](https://www.pathofexile.com/trade2).

PoE2DB et poe.ninja sont consultés avec les outils web du client. Le serveur MCP
fournit les calculs PoB2 ; il ne remplace pas ces sources par une base de prix locale.
Aucune clé d'API ni souscription supplémentaire n'est nécessaire pour le moteur local.

## Utilisation

Ouvrir ce dépôt comme projet dans son assistant, puis demander par exemple :

> Audite ce build PoB2, compare-le aux builds poe.ninja compatibles de ma ligue,
> puis mesure les upgrades réalisables pour 20 divines, sans dégrader mes défenses.

> Vérifie cette mécanique sur PoE2DB et teste le changement de support dans mon build.

> Estime cet objet copié en jeu avec des annonces comparables dans ma ligue PoE2.

Fournir un export PoB2, un fichier XML ou une URL de partage supportée pour les
calculs. Conserver les exports personnels dans `builds/`, ignoré par Git.
Le patch, la ligue et le mode sont vérifiés avant une recommandation ; aucune
ligue PoE1 ou ancienne économie n'est utilisée par défaut.

## Installation locale

Pré-requis : Bash, Git, Node.js 20 ou plus avec npm, LuaJIT 2.1 et le module Lua
`lua-utf8` (paquet LuaRocks `luautf8`). Le lanceur inclut `~/.local/bin` et
`~/.local/lib/?.so` pour les installations locales existantes. Vérification :

```bash
luajit -e 'require("lua-utf8")'
bash scripts/setup-pob2-mcp.sh
node tests/smoke.mjs
```

Le script installe les révisions épinglées dans [dependencies.env](dependencies.env)
sous `vendor/`, compile le MCP, applique ses patches à cette copie dédiée de PoB2
et génère l'arbre JSON à partir des données Lua. Il ne modifie pas une installation
PoB1/PoB2 externe et refuse d'écraser des patches modifiés localement.
Les dépendances occupent environ 1 Go. Linux est vérifié ; macOS n'a pas été testé,
et Windows nécessite cet environnement dans WSL.

Le script génère des configurations propres à la machine, ignorées par Git :

| Client | Configuration |
| --- | --- |
| Cursor | `.cursor/mcp.json` |
| Claude Code | `.mcp.json` |
| Codex | `.codex/config.toml` dans un projet approuvé |

Les configurations existantes sont conservées. Si le projet est déplacé,
mettre à jour le chemin absolu du lanceur dans ces fichiers. Pour un autre client
MCP local, enregistrer `bash /chemin/absolu/poe2assistant/scripts/start-pob2-mcp.sh`
comme serveur stdio nommé `pob2`. Recharger la connexion après configuration.
Une configuration de projet n'ajoute pas les outils à un chat déjà lancé ailleurs.
Les paramètres Codex suivent la [documentation officielle MCP](https://learn.chatgpt.com/docs/extend/mcp?surface=cli).

## FilterBlade MCP (Windows)

PoE2 loot-filter editing is supported through the community FilterBlade MCP.
Install and register it from the repository root:

```powershell
./scripts/setup-filterblade-mcp.ps1
node scripts/filterblade.mjs --list
```

This integration runs natively on Windows and preserves existing MCP servers.
See [FILTERBLADE.md](FILTERBLADE.md) for requirements, manual login, checkpoints
and exports. The [bundled workflow](.agents/skills/poe2-lootfilter/SKILL.md)
guides rule and strictness changes.

## Un seul jeu d'instructions

La [skill PoE2](.cursor/skills/poe2-expert/SKILL.md) contient les consignes communes.
[AGENTS.md](AGENTS.md) y dirige Codex ; [CLAUDE.md](CLAUDE.md) importe cette entrée.
Cursor découvre la skill dans `.cursor/skills/`. Les références spécialisées couvrent
[l'optimisation](.cursor/skills/poe2-expert/optimization.md),
[les prix](.cursor/skills/poe2-expert/pricing.md) et
[les sources](.cursor/skills/poe2-expert/sources.md).

Responses default to concise English. Detailed answers use a native artifact
when supported, or the [compact HTML template](.cursor/skills/poe2-expert/assets/long-answer.html),
with matching images and exact PoE2DB links for game skills and uniques.
See [presentation guidance](.cursor/skills/poe2-expert/presentation.md).

## Utiliser le MCP depuis le terminal

Le client utilise le SDK MCP installé avec le serveur :

```bash
node scripts/pob2.mjs --list
node scripts/pob2.mjs calls.json
```

Exemple `calls.json` :

```json
[
  {"name": "lua_ping", "arguments": {}},
  {"name": "search_tree_nodes", "arguments": {"query": "Life", "limit": 3}}
]
```

Pour un audit, placer `lua_load_build` avec `buildCode`, puis `lua_get_stats`
dans le même fichier d'appels. Une invocation conserve l'état du moteur entre
les appels ; une nouvelle invocation démarre une nouvelle session. Un échec MCP
arrête la séquence avec un code de sortie non nul.

## Validation et limites

`node tests/smoke.mjs` démarre le MCP depuis un autre répertoire, découvre les
outils, charge le fixture public fourni en amont, lit des statistiques calculées,
vérifie qu'un changement de niveau modifie la vie, recharge l'original et confirme
la restauration des valeurs. Il vérifie aussi la recherche dans l'arbre statique.
Le fixture historique teste l'intégration ; il ne démontre pas la justesse de
toutes les mécaniques du patch courant.

L'arbre statique est épinglé à `0_5`. Un export ancien peut charger un autre arbre :
vérifier sa version avant d'utiliser les suggestions de passifs. Les dépendances
épinglées ne se mettent pas automatiquement à jour. Pour une nouvelle version,
préserver les modifications sous `vendor/`, installer les nouvelles révisions
dans une copie propre, ajuster `dependencies.env`, relancer le setup et les tests,
puis vérifier les mécaniques concernées sur un build du patch visé.

Le lanceur force un seul moteur (`POB2_POOL_SIZE=0`) pour conserver un état unique
lors des modifications. Les suggestions et builds générés restent à vérifier,
notamment les objets fictifs, les conditions de combat et la disponibilité réelle.
Les données de marché nécessitent un accès web ; aucune API PoE1 n'est transposée.

Les dépendances tierces restent dans `vendor/` et conservent leurs licences
respectives : voir leurs fichiers de licence, dont les patches Lua hérités de PoB2.
