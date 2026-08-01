const express = require('express')
const cors = require('cors')
const apiRouter = require('./routes')

const app = express()
const port = process.env.PORT || 4000

app.use(cors())
app.use(express.json())
app.use('/api', apiRouter)

app.listen(port, () => {
  console.log(`POS API listening on port ${port}`)
})
