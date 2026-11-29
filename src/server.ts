import app from "./app";
import {env} from "./config/env";
import {pool} from "./config/db";

async function startServer(){
    try{
        await pool.query("SELECT NOW()");
        console.log("Database Connected");

        app.listen(env.port, ()=> {
            console.log(`Server is running on port ${env.port}`);
        })
    }
    catch(error){
        console.error("Database Connection Failed:", error);
        process.exit(1);
    }
}

startServer();