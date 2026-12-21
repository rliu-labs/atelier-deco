# Application Android (Trusted Web Activity)

L'APK est une coquille Android qui ouvre l'app web publiée sur
https://rliu-labs.github.io/atelier-deco/ en plein écran, via Chrome.
Toute mise à jour du site est visible dans l'appli sans réinstaller l'APK.

| Élément | Valeur |
|---|---|
| Paquet Android | `io.github.rliulabs.atelierdeco` |
| Version | 1.0.1 (code 2) |
| Android minimum | 7.0 (API 24), cible API 36 |
| Certificat | `CN=rliu-labs, OU=rliu-labs, O=rliu-labs, C=FR` |
| Empreinte SHA-256 | `BA:64:95:DB:1B:94:2E:37:BA:3D:96:CD:0C:57:18:D8:08:EC:D9:CB:1B:B4:A0:AA:91:C1:EA:D6:19:32:AB:DC` |

## Fichiers

- `twa-manifest.json` : configuration Bubblewrap (nom, couleurs, adresse, version).
- `assetlinks.json` : preuve de lien entre le site et l'appli. Il doit être servi à
  **la racine du domaine** : `https://rliu-labs.github.io/.well-known/assetlinks.json`
  (donc depuis un dépôt `rliu-labs.github.io`, pas depuis ce dépôt). Tant qu'il est
  absent, l'appli fonctionne mais affiche une petite barre d'adresse en haut.

La clé de signature n'est **jamais** dans ce dépôt (voir `.gitignore`).

## Refaire l'APK (nouvelle version)

Prérequis : Node 18+, JDK 17+, et la clé `atelier-deco-release.keystore` rangée hors du dépôt.

```sh
npm i -g @bubblewrap/cli
mkdir build-android && cd build-android
cp ../android/twa-manifest.json .
# Dans twa-manifest.json : augmenter appVersionCode (+1) et appVersionName,
# et mettre dans signingKey.path le chemin réel de la clé.
bubblewrap update      # régénère le projet Android
bubblewrap build       # demande le mot de passe de la clé, produit app-release-signed.apk
```

Il faut toujours signer avec **la même clé** : sinon le téléphone refuse
d'installer la mise à jour par-dessus l'ancienne version.
