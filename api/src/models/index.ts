import { Sequelize } from "sequelize";
import { DATABASE_URL as connectionUrl } from "../config";
import definePollutions, { PollutionModel } from "./pollutions.model";
import defineRefreshTokens, { RefreshTokenModel } from "./refresh-tokens.model";
import defineUsers, { UserModel } from "./users.model";

const isLocalHost = connectionUrl.includes("localhost") || connectionUrl.includes("127.0.0.1");
const useSsl =
  process.env.DB_SSL === "true" ||
  (process.env.DB_SSL !== "false" && !isLocalHost);

const sequelize = new Sequelize(connectionUrl, {
  dialect: "postgres",
  protocol: "postgres",
  dialectOptions: useSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      }
    : {},
  define: {
    timestamps: false
  }
});

export interface Database {
  Sequelize: typeof Sequelize;
  sequelize: Sequelize;
  pollutions: PollutionModel;
  users: UserModel;
  refreshTokens: RefreshTokenModel;
}

export const db: Database = {
  Sequelize,
  sequelize,
  pollutions: definePollutions(sequelize, Sequelize),
  users: defineUsers(sequelize),
  refreshTokens: defineRefreshTokens(sequelize)
};

export default db;
