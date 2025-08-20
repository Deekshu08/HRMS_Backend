import admin from '../../firebase';
import logger from "../../utils/logger";

const db = admin.firestore();
const employeeCollection = db.collection('employees')
const attendanceCollection = db.collection('attendance')

export const getAll = async () => { }