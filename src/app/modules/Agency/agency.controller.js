import { db } from "../../config/firebase.admin.js";
import AppError from "../../error/AppError.js";
import sendResponse from "../../utils/sendResponse.js"
import httpStatus from 'http-status';
import bcrypt from "bcrypt";
// import AppError from "../utils/AppError.js";
import { nanoid } from "nanoid";
import { generateRefreshToken, generateAccessToken } from "../../utils/generateToken.js";


export const getAllAgency = async (req, res, next) => {
    try {
        const citiesRef = db.collection('agency_applications');
        const snapshot = await citiesRef.where("status", "==", "pending").get();

        const agencies = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        const populatedAgencies = await Promise.all(
            agencies.map(async (agency) => {
                const userRef = db.collection("users").doc(agency.userId);
                const userSnap = await userRef.get();

                return {
                    ...agency,
                    user: userSnap.exists ? userSnap.data() : null
                };
            })
        );

        return sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: 'Fetched all agencies successfully',
            data: populatedAgencies,
        });
    } catch (error) {
        if (error instanceof AppError) {
            throw next(new AppError(httpStatus.INTERNAL_SERVER_ERROR, 'server error'))
        }
        console.log(error)
        return sendResponse(res, {
            statusCode: httpStatus.INTERNAL_SERVER_ERROR,
            success: false,
            message: 'filled to fetch all pending agency ',
            data: null,
        })
    }
}
export const getAllAgencies = async (req, res, next) => {
    try {
        const citiesRef = db.collection('agency_applications');
        const snapshot = await citiesRef.get();

        const agencies = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));

        const populatedAgencies = await Promise.all(
            agencies.map(async (agency) => {
                const userRef = db.collection("users").doc(agency.userId);
                const userSnap = await userRef.get();

                return {
                    ...agency,
                    user: userSnap.exists ? userSnap.data() : null
                };
            })
        );

        return sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: 'Fetched all agencies successfully',
            data: populatedAgencies,
        });
    } catch (error) {
        if (error instanceof AppError) {
            throw next(new AppError(httpStatus.INTERNAL_SERVER_ERROR, 'server error'))
        }
        console.log(error)
        return sendResponse(res, {
            statusCode: httpStatus.INTERNAL_SERVER_ERROR,
            success: false,
            message: 'filled to fetch all pending agency ',
            data: null,
        })
    }
}

export const updateApplicationStatus = async (req, res, next) => {
    try {
        const { id, status } = req.params;
        const { reason, acceptedBy } = req.body;

        if (status !== "accept" && status !== "reject") {
            return next(new AppError(httpStatus.BAD_REQUEST, "Invalid status"));
        }
        const docRef = db.collection("agency_applications").doc(id);

        // Check if document exists
        const doc = await docRef.get();
        if (!doc.exists) {
            return next(new AppError(httpStatus.NOT_FOUND, "Application not found"));
        }
        const updateData = {
            status,
            updatedAt: Date.now()
        };

        if (reason !== undefined) {
            updateData.reason = reason;
        }
        if (acceptedBy !== undefined) {
            updateData.acceptedBy = acceptedBy;
        }

        await docRef.update(updateData);


        return sendResponse(res, {
            statusCode: httpStatus.OK,
            success: true,
            message: `Agency application ${status}ed successfully`,
            data: { id, status },
        });

    } catch (error) {
        console.log(error);
        return next(
            new AppError(httpStatus.INTERNAL_SERVER_ERROR, "Failed to update status")
        );
    }
};


export const registerAgency = async (req, res, next) => {
    try {
        const { name, email, password, agencyId, isSeller } = req.body;

        if (!name || !email || !password || !agencyId)
            throw new AppError(400, "All fields are required");

        const existing = await db
            .collection("agency_users")
            .where("agencyId", "==", agencyId)
            .get();

        if (!existing.empty) throw new AppError(400, "AgencyID already exists");

        const passwordHash = await bcrypt.hash(password, 10);

        const uid = nanoid();

        await db.collection("agency_users").doc(uid).set({
            uid,
            name,
            email,
            agencyId,
            role: isSeller ? "agency-seller" : 'agency',
            passwordHash,
            createdAt: new Date(),
        });

        res.status(201).json({
            success: true,
            message: "Agency registered successfully",
        });
    } catch (err) {
        next(err);
    }
};

export const loginAgency = async (req, res, next) => {
    try {
        const { agencyId, password } = req.body;
        console.log(req.body)

        if (!agencyId || !password)
            throw new AppError(400, "AgencyID and password required");

        const snapshot = await db
            .collection("agency_users")
            .where("agencyId", "==", agencyId)
            .get();

        if (snapshot.empty)
            throw new AppError(400, "Invalid AgencyID or password");

        const user = snapshot.docs[0].data();

        const validPassword = await bcrypt.compare(password, user.passwordHash);
        if (!validPassword)
            throw new AppError(400, "Invalid AgencyID or password");

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        // Set cookie secure options
        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.json({
            success: true,
            accessToken,
            user: {
                uid: user.uid,
                name: user.name,
                agencyId: user.agencyId,
                role: user.role,
            },
        });
    } catch (err) {
        next(err);
    }
};
