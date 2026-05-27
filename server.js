const express = require("express");
const sql = require("mssql");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

/* =========================
   RUTA PRINCIPAL (OBLIGATORIA EN AZURE)
========================= */
app.get("/", (req, res) => {
    res.send("API de Estudiantes funcionando en Azure 🚀");
});

/* =========================
   CONFIGURACIÓN AZURE SQL
========================= */
const config = {
    user: "adminsql",
    password: "Proyecto2026$",
    server: "proyecto-estudiante.database.windows.net",
    database: "EstudiantesDB",
    options: {
        encrypt: true,
        trustServerCertificate: false
    }
};

/* =========================
   CONEXIÓN A SQL (NO BLOQUEANTE)
========================= */
sql.connect(config)
    .then(() => {
        console.log("✅ Conectado a SQL Azure");
    })
    .catch(err => {
        console.log("❌ Error de conexión SQL:", err);
    });

/* =========================
   MOSTRAR ESTUDIANTES
========================= */
app.get("/estudiantes", async (req, res) => {
    try {
        const resultado = await sql.query("SELECT * FROM Estudiantes");
        res.json(resultado.recordset);
    } catch (error) {
        console.log(error);
        res.status(500).send("Error al obtener estudiantes");
    }
});

/* =========================
   AGREGAR ESTUDIANTE
========================= */
app.post("/estudiantes", async (req, res) => {
    try {
        const { nombres, apellidos, carnet, edad } = req.body;

        await sql.request()
            .input("nombres", sql.VarChar, nombres)
            .input("apellidos", sql.VarChar, apellidos)
            .input("carnet", sql.VarChar, carnet)
            .input("edad", sql.Int, edad)
            .query(`
                INSERT INTO Estudiantes (Nombres, Apellidos, NumeroCarnet, Edad)
                VALUES (@nombres, @apellidos, @carnet, @edad)
            `);

        res.send("✅ Estudiante agregado correctamente");

    } catch (error) {
        console.log(error);
        res.status(500).send("Error al agregar estudiante");
    }
});

/* =========================
   ELIMINAR ESTUDIANTE
========================= */
app.delete("/estudiantes/:id", async (req, res) => {
    try {
        const id = req.params.id;

        await sql.request()
            .input("id", sql.Int, id)
            .query("DELETE FROM Estudiantes WHERE Id = @id");

        res.send("🗑️ Estudiante eliminado correctamente");

    } catch (error) {
        console.log(error);
        res.status(500).send("Error al eliminar estudiante");
    }
});

/* =========================
   PUERTO AZURE (OBLIGATORIO)
========================= */
const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log("🚀 Servidor corriendo en puerto " + port);
});