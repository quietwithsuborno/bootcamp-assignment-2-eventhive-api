import { AppError, FieldError } from "../../utils/AppError";
const allowedRoles = ["attendee", "organizer"]
const emailPattern = /^\S+@\S+\.\S+$/

export function validateSignup(body:any):{
    name: string;
    email:string;
    password: string;
    role: string
}
{
    const data = body ??{}
    const errors: FieldError[]=[];
    if(typeof data.name !== "string" || data.name.trim() === ""){
        errors.push({field: "name", message: "Name is required"});
    }

    if(typeof data.email !== "string" || !emailPattern.test(data.email)){
        errors.push({field: "email", message: "A valid email is required"});
    }

    if(typeof data.password !== "string" || data.password === ""){
        errors.push({field: "password", message: "Password is required"})
    }

    if(data.role !== undefined && !allowedRoles.includes(data.role)){
        errors.push({field: "role", message: "Role must be attendee or organizer"})
    }

    if(errors.length > 0){
        throw new AppError(400, "Validation Error", errors);
    }

    return {
        name: data.name,
        email:data.email,
        password: data.password,
        role: data.role ?? "attendee",
    }
}

export function validateLogin(body: any): {email: string; password: string}{
    const data = body ?? {};
    const errors: FieldError[]=[];

    if (typeof data.email !== "string" || !emailPattern.test(data.email)){
        errors.push({field: "email", message: "A valid email is required"});
    }

    if (typeof data.password !== "string" || data.password === ""){
        errors.push({field:"password", message: "Password is required"})
    }

    if (errors.length > 0){
        throw new AppError(400, "Validation Error", errors);
    }

    return {email: data.email, password: data.password}
}