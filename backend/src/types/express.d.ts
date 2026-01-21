import { JwtPayload } from "jsonwebtoken";

interface UserPayload extends JwtPayload {
    userId: string;
    email: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: UserPayload;
        }
    }
}

// This export is needed to make this file a module
export { };
