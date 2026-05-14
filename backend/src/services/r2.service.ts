import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "@/config/env.js";

const r2 = new S3Client({
  endpoint: env.R2_ENDPOINT,
  region: "auto",
  credentials: {
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
  },
});

export const r2Service = {
  async upload(params: {
    key: string;
    body: Buffer;
    contentType: string;
  }) {
    await r2.send(
      new PutObjectCommand({
        Bucket: env.R2_BUCKET,
        Key: params.key,
        Body: params.body,
        ContentType: params.contentType,
      }),
    );
    return `${env.R2_PUBLIC_BASE_URL}/${params.key}`;
  },
};
