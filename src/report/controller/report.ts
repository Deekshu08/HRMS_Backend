import * as admin from 'firebase-admin';
import logger from '../../utils/logger';
import { Report } from '../models/report';
const db = admin.firestore();
const reportCollection = db.collection('reports');

export const createReport = async (data: Report) => {
    try {
        logger.info('Creating new report');
        const docRef = reportCollection.doc();
        const report = {
            ...data,
            id: docRef.id,
            isDeleted: false,
            createdAt: Date.now()
        };

        await docRef.set(report);
        logger.info('Report created successfully', { reportId: docRef.id });

        return {
            message: 'Report created successfully',
            report: report,
        };
    } catch (error) {
        logger.error('Error creating report', { error });
        throw error;
    }
};

export const getAllReport = async () => {
    try {
        logger.info('Fetching all reports');
        const snapshot = await reportCollection.get();

        if (snapshot.empty) {
            logger.warn('No reports found');
            return {
                message: 'No reports found',
            };
        }

        const reports = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })) as Report[];

        logger.info('Reports fetched successfully');
        return {
            message: 'Reports fetched successfully',
            reports: reports,
        };
    } catch (error) {
        logger.error('Error fetching reports', { error });
        throw error;
    }
};

export const deleteReport = async (id: string) => {
    try {
        logger.info('Deleting report', { reportId: id });

        const reportRef = reportCollection.doc(id);
        const snap = await reportRef.get();

        if (!snap.exists) {
            throw new Error("Report not found");
        }

        await reportRef.update({
            isDeleted: true,
            deletedAt: Date.now(),
        });

        logger.info('Report deleted successfully', { reportId: id });
        return {
            message: 'Report deleted successfully',
        };
    } catch (error) {
        logger.error('Error deleting report', { error });
        throw error;
    }
};

