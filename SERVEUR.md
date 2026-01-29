# Comment lancer le jeu

Les modules ES6 nécessitent un serveur HTTP pour fonctionner. Voici plusieurs méthodes :

## Méthode 1 : Python (recommandé)

```bash
# Python 3
python3 -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Puis ouvrez : http://localhost:8000

## Méthode 2 : Node.js (avec http-server)

```bash
npm install -g http-server
http-server -p 8000
```

## Méthode 3 : PHP

```bash
php -S localhost:8000
```

## Méthode 4 : VS Code

Installez l'extension "Live Server" et cliquez sur "Go Live"
