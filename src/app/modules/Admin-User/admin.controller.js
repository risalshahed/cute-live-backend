import admin from "../../config/firebase.admin.js";
import AppError from "../../error/AppError.js";
import httpsStatus from 'http-status';


export const createAdminUsers = async (req, res, next) => {
    const { email, password, fullName, role, country } = req.body;

    // 1. Input Validation
    if (!email || !password || !fullName || !role || !country) {
        return next(new AppError(httpsStatus.BAD_REQUEST, 'Missing required fields (email, password, fullName, role, country).'));
    }

    try {
        const userRecord = await admin.auth().createUser({
            email: email,
            password: password,
            displayName: fullName,
            emailVerified: false,
        });
        const uid = userRecord.uid;

        await admin.auth().setCustomUserClaims(uid, {
            role: role,
            country: country
        });

 
        const userProfileRef = admin.firestore().collection('adminUsers').doc(uid);

        await userProfileRef.set({
            uid: uid,
            fullName: fullName,
            email: email,
            country: country,
            role: role,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        console.log(`Successfully created new admin user: ${uid}`);

        return res.status(httpsStatus.CREATED).json({ // 201 CREATED status
            success: true,
            statusCode: httpsStatus.CREATED,
            message: 'Admin user created and profile saved successfully.',
            data: { uid, email, role }
        });

    } catch (error) {
        if (error.code === 'auth/email-already-in-use') {
            return next(new AppError(httpsStatus.CONFLICT, 'The email address is already in use by another account.'));
        }

        console.error('Firebase User Creation Error:', error);
        return next(new AppError(httpsStatus.INTERNAL_SERVER_ERROR, 'Failed to create user account due to a server error.'));
    }
}