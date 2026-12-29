
import { connect } from "@/dbconfig/dbConfigurations";
import { GETTOKENDATA } from "@/helpers/getTokenData";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";

const FREE_DEMO_LIMIT = 150;

export async function GET(request: NextRequest) {
    try {
        await connect();

        const uid = GETTOKENDATA(request);

        if (!uid) {
            return NextResponse.json(
                { error: "Unauthorized user" },
                { status: 401 }
            );
        }

        const userData = await user.findById(uid).select("freeDemo");

        if (!userData) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const timeSpend = userData.freeDemo?.timeSpend ?? 0;
        const remainingTime = Math.max(
            0,
            FREE_DEMO_LIMIT - timeSpend
        );

        return NextResponse.json(
            {
                success: true,
                data: {
                    ...userData.freeDemo,
                    remainingTime,
                    limitReached: remainingTime <= 0
                }
            },
            { status: 200 }
        );

    } catch (error) {
        return NextResponse.json(
            { error: "Internal Server error -> " + error },
            { status: 500 }
        );
    }
}
