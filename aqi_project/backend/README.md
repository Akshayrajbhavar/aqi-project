Backend README

1) Copy .env.example to .env and set WAQI_TOKEN to your token from https://aqicn.org/data-platform/token/
2) Run:
   npm install
   npm run dev    # requires nodemon
   or
   npm start
3) Backend will run on PORT (default 4000)

Endpoints:
GET /api/search?city=Delhi
GET /api/feed/:uid
