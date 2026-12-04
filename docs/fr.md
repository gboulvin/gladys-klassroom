# Klassroom

Carnet de liaison numérique du primaire : affiche dans Gladys les messages non lus et les signatures en attente de chaque enfant.

## Installation

Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes, cherchez **Klassroom** et cliquez sur **Installer**. Attendez le démarrage du conteneur.

## Configuration

Saisissez l'e-mail et le mot de passe de votre compte parent (celui de l'application Klassroom), puis enregistrez. Le bouton **Tester la connexion** les vérifie. L'intervalle de rafraîchissement est de 10 minutes par défaut. Les identifiants restent dans Gladys et ne sont envoyés qu'à Klassroom.

## Utilisation

Cliquez sur **Scanner** pour créer un appareil par enfant, avec deux compteurs : _Messages non lus_ et _Signatures en attente_.

## Scènes et tableaux de bord

**Déclencheurs** : _Nouveau message_ et _Signature demandée_ (variables : enfant, nombre, titre). **Action** : _Rafraîchir Klassroom_ (sorties : children, unread_messages, pending_signatures). **Widget** : _Vue Klassroom_ affiche les compteurs par enfant, avec un bouton Rafraîchir.

## Limites

Klassroom n'a pas d'API publique documentée : les requêtes sont une hypothèse à vérifier et à ajuster. Cloud uniquement, disponible partout dans le monde.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-klassroom/issues).
