import { Injectable } from '@nestjs/common';
import { S3Client, PutObjectCommand, GetObjectCommand, CreateBucketCommand, HeadBucketCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class DocumentsService {
  private s3: S3Client;
  private bucket: string;

  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    private audit: AuditService,
  ) {
    this.bucket = config.get('S3_BUCKET') || 'telemed-documents';
    this.s3 = new S3Client({
      endpoint: config.get('S3_ENDPOINT') || 'http://localhost:9000',
      region: config.get('S3_REGION') || 'us-east-1',
      credentials: {
        accessKeyId: config.get('S3_ACCESS_KEY') || 'minioadmin',
        secretAccessKey: config.get('S3_SECRET_KEY') || 'minioadmin',
      },
      forcePathStyle: true,
    });
    this.ensureBucket();
  }

  private async ensureBucket() {
    try {
      await this.s3.send(new HeadBucketCommand({ Bucket: this.bucket }));
    } catch {
      try {
        await this.s3.send(new CreateBucketCommand({ Bucket: this.bucket }));
      } catch {
        // bucket may already exist
      }
    }
  }

  async upload(patientUserId: string, file: Express.Multer.File, consultationId?: string) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    if (!patient) throw new Error('Patient not found');

    const s3Key = `patients/${patient.id}/${Date.now()}-${file.originalname}`;

    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: s3Key,
        Body: file.buffer,
        ContentType: file.mimetype,
      }),
    );

    const doc = await this.prisma.uploadedDocument.create({
      data: {
        patientId: patient.id,
        consultationId,
        fileName: file.originalname,
        mimeType: file.mimetype,
        s3Key,
        fileSize: file.size,
      },
    });

    await this.audit.create({
      userId: patientUserId,
      action: 'UPLOAD',
      entity: 'UploadedDocument',
      entityId: doc.id,
    });

    return doc;
  }

  async findMyDocuments(patientUserId: string) {
    const patient = await this.prisma.patientProfile.findUnique({ where: { userId: patientUserId } });
    return this.prisma.uploadedDocument.findMany({
      where: { patientId: patient?.id },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async findPatientDocuments(patientId: string) {
    return this.prisma.uploadedDocument.findMany({
      where: { patientId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async getDownloadUrl(id: string) {
    const doc = await this.prisma.uploadedDocument.findUnique({ where: { id } });
    if (!doc) throw new Error('Document not found');

    const url = await getSignedUrl(
      this.s3,
      new GetObjectCommand({ Bucket: this.bucket, Key: doc.s3Key }),
      { expiresIn: 3600 },
    );

    return { url, fileName: doc.fileName, mimeType: doc.mimeType };
  }
}
