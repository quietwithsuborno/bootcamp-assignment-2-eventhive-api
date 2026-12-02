import {AppError} from "./AppError";

export function parseId(value:string | string[] | undefined):number{

    if (typeof value !== "string") {
        throw new AppError(400, "Invalid id");
    }
    
    const id = Number(value)

    if(!Number.isInteger(id) || id <= 0 || id > 2147483647){
        throw new AppError(400, "Invalid id");
    }
    return id;
}