import { Sequelize, DataTypes, Model, ModelStatic } from "sequelize";

export interface RefreshTokenAttributes {
  tokenHash: string;
  userId: number;
  expiresAt: Date;
}

export interface RefreshTokenInstance
  extends Model<RefreshTokenAttributes>,
    RefreshTokenAttributes {}

export type RefreshTokenModel = ModelStatic<RefreshTokenInstance>;

/** Refresh tokens actifs. Seule leur empreinte est stockée ; supprimer la ligne révoque le token. */
export default function defineRefreshTokens(sequelize: Sequelize): RefreshTokenModel {
  return sequelize.define<RefreshTokenInstance>(
    "refreshToken",
    {
      tokenHash: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false
      },
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      expiresAt: {
        type: DataTypes.DATE,
        allowNull: false
      }
    },
    {
      tableName: "refresh_tokens",
      freezeTableName: true,
      timestamps: false
    }
  );
}
