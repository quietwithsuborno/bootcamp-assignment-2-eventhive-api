import {AppError} from "./AppError";

export function parseId(value:string):number{
    const id = Number(value)

    if(!Number.isInteger(id) || id <= 0 || id > 214748347){
        throw new AppError(400, "Invalid id");
    }
    return id;
}