import express from 'express'
import startApp from './src/app.controller.js'
import "dotenv/config"
const app = express()
const port = process.env.PORT

startApp(app,express)
app.listen(port, () => console.log(`Example app listening on port ${port}!`))