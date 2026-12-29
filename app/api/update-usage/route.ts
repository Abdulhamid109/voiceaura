import { connect } from "@/dbconfig/dbConfigurations";
import { GETTOKENDATA } from "@/helpers/getTokenData";
import user from "@/models/User.modal";
import { NextRequest, NextResponse } from "next/server";

const FREE_DEMO_LIMIT = 150;

export async function POST(request: NextRequest) {
    try {
        await connect();

        const uid = GETTOKENDATA(request);

        if (!uid) {
            return NextResponse.json(
                { error: "Unauthorized user" },
                { status: 401 }
            );
        }

        const { elapsedTime: rawElapsedTime } = await request.json();
        const elapsedTime = Number(rawElapsedTime);

        if (
            !Number.isInteger(elapsedTime) ||
            elapsedTime <= 0 ||
            elapsedTime > FREE_DEMO_LIMIT
        ) {
            return NextResponse.json(
                { error: "Invalid elapsed time" },
                { status: 400 }
            );
        }

        console.log("Saving translation usage:", {
            uid: String(uid),
            elapsedTime,
        });

        const updatedUser = await user.findOneAndUpdate(
            {
                _id: uid,
                "freeDemo.expired": { $ne: true },
                $or: [
                    { "freeDemo.timeSpend": { $exists: false } },
                    {
                        "freeDemo.timeSpend": {
                            $lte: FREE_DEMO_LIMIT - elapsedTime,
                        },
                    },
                ],
            },
            {
                $inc: {
                    "freeDemo.timeSpend": elapsedTime,
                },
                $set: {
                    "freeDemo.TotalTime": FREE_DEMO_LIMIT,
                },
            },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedUser) {
            console.log("No user updated. Check UID or usage limit.");

            return NextResponse.json(
                {
                    success: false,
                    limitReached: true,
                    error: "User not found or free translation limit reached",
                },
                { status: 403 }
            );
        }

        console.log("MongoDB usage saved:", {
            userId: updatedUser._id,
            freeDemo: updatedUser.freeDemo,
        });

        return NextResponse.json({
            success: true,
            data: {
                timeSpend: updatedUser.freeDemo?.timeSpend ?? 0,
                remainingTime: Math.max(
                    0,
                    FREE_DEMO_LIMIT -
                    (updatedUser.freeDemo?.timeSpend ?? 0)
                ),
                TotalTime: FREE_DEMO_LIMIT,
            },
        });

    } catch (error) {
        console.error("Update usage error:", error);

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error
                    ? error.message
                    : "Unknown error",
            },
            { status: 500 }
        );
    }
}