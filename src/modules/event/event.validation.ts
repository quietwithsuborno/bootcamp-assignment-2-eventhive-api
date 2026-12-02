import {AppError, FieldError} from "../../utils/AppError";

function isNonEmptyString(value: any): boolean {
    return typeof value === "string" && value.trim() !== "";
}

export type CreateEventInput = {
    title: string;
    description: string;
    category: string;
    date: string;
    location : string;
    total_seats: number;
    price: number;
}

export function validateCreateEvent(body: any): CreateEventInput {
    const data = body ?? {}
    const errors: FieldError[] = [];

    for (const field of ["title", "description", "category", "category", "location"]) {
        if (!isNonEmptyString(data[field])) {
            errors.push({ field, message: `${field} is required` });
        }
    }

    if(typeof data.date !== "string" || isNaN(Date.parse(data.date))) {
        errors.push({field: "date", message: "date must be a valid date"})
    }

    if (!Number.isInteger(data.total_seats) || data.total_seats <= 0) {
        errors.push({ field: "total_seats", message: "total_seats must be an integer greater than 0" });
    }

    if(typeof data.price !== "number" || data.price < 0){
        errors.push({field: "price", message: "price must be a number 0 or greater"})
    }

    if (errors.length > 0) {
        throw new AppError(400, "validation Error", errors);
    }

    return {
        title: data.title,
        description: data.description,
        category: data.category,
        date: data.date,
        location: data.location,
        total_seats: data.total_seats,
        price: data.price
    }
}


const updatableFields = ["title", "description", "category", "date", "location", "total_seats", "price"];

export function validateUpdateEvent(body: any): Partial<CreateEventInput> {
    const data = body ?? {}
    const errors: FieldError[] = [];
    const result: Partial<CreateEventInput> = {};

    const provided = updatableFields.filter((field) => data[field] !== undefined); 

    if(provided.length === 0){
        throw new AppError(400, "Validation Error", [{field: "body", message: "At least one updatable field is required"}]);
    }

    for (const field of ["title", "description", "category", "location"] as const){
        if(data[field] !== undefined){
            if(!isNonEmptyString(data[field])){
                errors.push({field, message: `${field} must be a non-empty string` })
            }
            else{
                result[field] = data[field];
            }
        }
    }

    if(data.date !== undefined){
        if(typeof data.date !== "string" || isNaN(Date.parse(data.date))){
            errors.push({field: "date", message: "date must be a valid date"})
        }
        else{
            result.date = data.date;
        }
    }

    if(data.total_seats !== undefined){
        if(!Number.isInteger(data.total_seats) || data.total_seats <= 0){
            errors.push({field: "total_seats", message: "total_seats must be an integer greater than 0"})
        }
        else{
            result.total_seats = data.total_seats;
        }
    }

    if(data.price !== undefined){
        if(typeof data.price !== "number" || data.price < 0){
            errors.push({field: "price", message: "price must be a number 0 or greater"})
        }
        else{
            result.price = data.price;
        }
    }

    if(errors.length > 0){
        throw new AppError(400, "Validation Error", errors);
    }

    return result; 
}