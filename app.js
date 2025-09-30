const express    = require('express');
const { engine } = require('express-handlebars');  
const app        = express();
const path       = require('path');
const db         = require('./db/connection');
const bodyParser = require('body-parser');
const Job        = require('./models/Job');
const { Sequelize } = require('sequelize');
const sequelize  = require('./models/Job');
const Op         = Sequelize.Op;

const PORT = 3000;

// body parser
app.use(bodyParser.urlencoded({ extended: false }));

// handlebars
app.set('views', path.join(__dirname, 'views'));
app.engine('handlebars', engine({ defaultLayout: 'main' })); 
app.set('view engine', 'handlebars');

// static folder
app.use(express.static(path.join(__dirname, 'public')));

// routes - rotas
app.get('/', (req, res) => {

  let search = req.query.job;
  let query  = '%'+search+'%';

  if (!search) {
    Job.findAll({
      order: [
        ['createdAt', 'DESC']
      ]
    })
    .then(jobs => {
      res.render('index', {
        jobs
      });
    })
    .catch(err => console.log(err));
  } else {
    let query = '%' + search + '%'; // monta o padrão para LIKE

    Job.findAll({
      where: { title: { [Op.like]: query } }, // agora usa query
      order: [
        ['createdAt', 'DESC']
      ]
    })
    .then(jobs => {
      res.render('index', {
        jobs, search
      });
    })
    .catch(err => console.log(err));
  }
});

// jobs routes
app.use('/jobs', require('./routes/jobs'));

// db connection e sincronização
db.authenticate()
  .then(() => {
    console.log("Conectou ao banco com sucesso");
    return db.sync();
  })
  .then(() => {
    app.listen(PORT, () => {
      console.log(`O express está rodando na porta ${PORT}`);
    });
  })
  .catch(err => {
    console.log("Ocorreu um erro ao conectar ou sincronizar:", err);
  });