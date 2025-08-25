export interface Report{
    id?:string,
    Snum?:string,
    type:string,
    name:string,
    description:string,
    isDeleted:boolean,
    createdAt?:number,
    updatedAt?:number
}