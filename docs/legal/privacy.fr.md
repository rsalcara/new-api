# Politique de confidentialité — InfiniteHub

**Entrée en vigueur :** 29 décembre 2026 · **Version :** 2026-12-29

La présente Politique de confidentialité décrit comment **InfiniteHub**, opérateur de la plateforme https://infinitehub.io (« InfiniteHub », « nous »), collecte, utilise, partage et protège les données personnelles, conformément à la Loi générale sur la protection des données, la LGPD (loi brésilienne n° 13.709/2018).

## 1. Responsable du traitement et délégué à la protection des données

1.1. InfiniteHub est le responsable du traitement des données personnelles traitées dans le tableau de bord, lors de l'inscription et dans l'exploitation de la plateforme, qui fonctionne sur l'**infrastructure propre** d'InfiniteHub (serveurs, passerelle, tableau de bord et base de données). Le Client est le responsable du traitement des données personnelles présentes dans le Contenu du Client qu'il soumet aux services, et InfiniteHub agit comme sous-traitant dans ce traitement.

1.2. Délégué à la protection des données (DPO) : contact à **lgpd@infinitehub.io**. Questions générales : **suporte@infinitehub.io**.

## 2. Données que nous collectons

| Catégorie | Exemples | Finalité | Base légale — LGPD (loi brésilienne n° 13.709/2018) |
| --- | --- | --- | --- |
| Inscription et compte | nom d'utilisateur, e-mail, mot de passe (stocké sous forme de hachage), groupe, langue, fuseau horaire | créer et maintenir le compte, authentifier, communiquer | exécution du contrat (art. 7º, V) ; intérêt légitime (art. 7º, IX) |
| Paiements et solde | identifiant de client chez Stripe, événements de paiement, montant, devise, solde et historique des crédits | traiter les paiements, créditer le solde, émettre les écritures comptables | exécution du contrat ; obligation légale (art. 7º, II) |
| Utilisation de l'API | modèle, nombre de jetons, heure, statut, canal, identifiant de la requête, temps de réponse, adresse IP | facturation, qualité, capacité, sécurité et lutte contre la fraude | exécution du contrat ; intérêt légitime |
| Contenu des requêtes | prompts, paramètres et Sorties | traiter la requête sur l'infrastructure propre d'InfiniteHub et livrer la réponse ; lorsque le modèle choisi est fourni par des tiers, la transmettre de manière anonymisée au fournisseur de ce modèle. **Il n'est pas stocké (rétention zéro)** | exécution du contrat |
| Journaux et sécurité | journaux d'accès, événements d'audit, acceptation des conditions (version, date et heure, IP), tentatives d'authentification | sécurité, audit, respect d'une obligation légale et défense dans le cadre d'une procédure | intérêt légitime ; obligation légale |
| Appareil et navigation | adresse IP, navigateur, système d'exploitation, pages consultées, cookies de session | exploiter le tableau de bord, diagnostiquer les erreurs, prévenir la fraude | intérêt légitime ; exécution du contrat |
| Communications | messages de support, e-mails transactionnels, avis de modification des conditions | service client, assistance et communication obligatoire | exécution du contrat ; intérêt légitime |

L'adresse IP et l'identifiant du compte sont utilisés uniquement en interne (sécurité, lutte contre la fraude et facturation) et **ne sont pas envoyés aux fournisseurs de modèles** : les requêtes sont anonymisées avant leur transmission.

Nous ne collectons pas intentionnellement de données personnelles sensibles (origine raciale, conviction religieuse, donnée relative à la santé, orientation sexuelle, donnée génétique ou biométrique). Le Client ne doit pas soumettre ce type de données sans base légale et sans accord spécifique.

## 3. Comment nous utilisons les données

Nous utilisons les données pour : (a) créer, authentifier et maintenir le compte ; (b) traiter les requêtes sur l'infrastructure propre d'InfiniteHub et, lorsque le modèle choisi est fourni par des tiers, les transmettre de manière anonymisée au fournisseur de ce modèle ; (c) calculer la consommation, débiter les crédits et traiter les paiements ; (d) exploiter, surveiller, mesurer et améliorer la plateforme ; (e) prévenir la fraude, les abus et les incidents de sécurité, et enquêter sur les violations de l'AUP ; (f) envoyer des communications transactionnelles et des avis sur les modifications des conditions ou des prix ; (g) répondre aux demandes des personnes concernées et des autorités ; et (h) exercer des droits dans le cadre de procédures administratives ou judiciaires.

**Nous n'utilisons pas le Contenu du Client, les Entrées ou les Sorties pour entraîner, ajuster ou développer nos propres modèles d'apprentissage automatique ou d'intelligence artificielle.**

**Toutes les requêtes sont anonymisées avant leur transmission aux fournisseurs de modèles : aucun identifiant du compte, aucune adresse IP ni aucune donnée permettant de les relier au Client n'est envoyé. Nous appliquons une politique de rétention zéro : nous ne stockons pas le contenu des requêtes ni des réponses.**

## 4. Partage

Nous ne partageons les données qu'avec les personnes nécessaires à l'exploitation de la plateforme, dans les hypothèses suivantes :

| Destinataire | Données partagées | Finalité |
| --- | --- | --- |
| Infrastructure propre d'InfiniteHub (serveurs de la passerelle, tableau de bord et base de données) | données nécessaires à l'exploitation de la plateforme | exploiter la plateforme, traiter les requêtes, livrer les réponses et conserver les registres de facturation et d'audit |
| Fournisseurs de modèles d'IA (par exemple, OpenAI, Anthropic, Google, entre autres disponibles dans le tableau de bord), lorsque le modèle choisi est fourni par des tiers | contenu nécessaire à l'inférence, **anonymisé** (sans identifiant du compte et sans adresse IP), et métadonnées techniques de l'appel | traiter la requête du modèle demandé, selon les politiques du fournisseur |
| Stripe | nom, e-mail, données de paiement et identifiant de la transaction | traiter les paiements et prévenir la fraude |
| Fournisseurs d'infrastructure et de réseau (par exemple, Cloudflare) | adresse IP, en-têtes de requête et données de navigation | distribution, sécurité, atténuation des attaques et CDN |
| Fournisseurs d'authentification sociale (par exemple, Google) | identifiant et e-mail du compte, lorsque la connexion sociale est utilisée | authentifier l'utilisateur |
| Autorités publiques et judiciaires | données exigées par la loi, par une décision de justice ou par une autorité compétente | respect d'une obligation légale et défense de droits |
| Cabinets de conseil et prestataires de services | données strictement nécessaires, sous obligation de confidentialité | comptabilité, audit, support et conseil juridique |

Nous ne vendons pas de données personnelles. Le Client est responsable de la vérification des politiques de données des fournisseurs des modèles qu'il choisit.

## 5. Transfert international

La plateforme, les fournisseurs de modèles et les moyens de paiement peuvent opérer hors du Brésil, ce qui implique un transfert international de données. Ces transferts sont réalisés avec des garanties contractuelles appropriées (clauses types, conditions de traitement des données des fournisseurs) et avec des mesures de sécurité techniques et administratives.

## 6. Conservation

Nous conservons les données pendant la durée nécessaire aux finalités décrites : (a) données d'inscription et de compte : tant que le compte existe et pendant 6 mois au maximum après sa clôture, sauf obligation légale ; (b) registres d'utilisation et de facturation : pendant la durée nécessaire à des fins comptables, fiscales et de défense, en règle générale 5 ans ; (c) journaux de sécurité et d'audit : en règle générale 6 mois, pouvant être prolongés en cas d'incident ou d'enquête ; (d) registres d'acceptation des conditions : tant que le compte existe, à des fins de preuve ; (e) contenu des requêtes et des réponses : **rétention zéro** — il n'est pas stocké par InfiniteHub ; il n'existe que pendant le traitement, pendant la durée nécessaire pour fournir la réponse. Lorsque le modèle choisi est fourni par des tiers, le contenu anonymisé est transmis au fournisseur, qui applique sa propre politique de conservation.

## 7. Sécurité

Nous adoptons des mesures techniques et administratives raisonnables pour protéger les données : chiffrement en transit (HTTPS/TLS), mots de passe stockés sous forme de hachage, contrôle d'accès par profil, journalisation d'audit, limitation de débit, en-têtes de sécurité, sauvegardes et ségrégation des environnements. Aucun système n'est totalement à l'abri d'incidents ; en cas d'incident significatif, nous informerons les personnes concernées et l'autorité compétente conformément à la loi.

## 8. Cookies et technologies

Nous utilisons des cookies et des technologies similaires strictement nécessaires à l'authentification, à la session, aux préférences de langue et à la sécurité. Nous n'utilisons pas de cookies de publicité comportementale de tiers. Le navigateur peut bloquer ou supprimer les cookies, mais cela peut empêcher la connexion et l'utilisation du tableau de bord.

## 9. Mineurs

La plateforme est destinée aux personnes majeures de 18 ans et à un usage commercial et professionnel. Nous ne collectons pas intentionnellement de données d'enfants ou d'adolescents. Si nous identifions une collecte indue, nous prendrons des mesures aux fins de suppression et informerons les responsables.

## 10. Droits des personnes concernées

Aux termes de l'art. 18 de la LGPD (loi brésilienne n° 13.709/2018), la personne concernée peut demander, à tout moment et gratuitement : la confirmation de l'existence d'un traitement ; l'accès aux données ; la rectification des données incomplètes, inexactes ou obsolètes ; l'anonymisation, le blocage ou l'élimination des données inutiles ou traitées en violation de la loi ; la portabilité ; des informations sur les partages ; la révocation du consentement, le cas échéant ; et l'élimination des données traitées sur la base du consentement. Les demandes doivent être envoyées à **lgpd@infinitehub.io** et il y est répondu dans un délai raisonnable, en règle générale jusqu'à 15 jours, un justificatif d'identité pouvant être demandé. La personne concernée peut également introduire une réclamation auprès de l'Autorité nationale de protection des données (ANPD).

## 11. Modifications

La présente Politique peut être mise à jour pour refléter des changements juridiques, techniques ou opérationnels. Les modifications substantielles seront communiquées par e-mail ou par avis dans le tableau de bord, avec une nouvelle date d'entrée en vigueur. La poursuite de l'utilisation après l'entrée en vigueur implique la connaissance de la nouvelle version.

## 12. Contact

Délégué (DPO) : **lgpd@infinitehub.io** · Support général : **suporte@infinitehub.io** · Canal officiel : https://infinitehub.io
