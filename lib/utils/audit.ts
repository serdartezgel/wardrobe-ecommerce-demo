type AuditLogWriter = {
  auditLog: {
    create: (args: {
      data: {
        actorId: string;
        actorRole: string;
        action: string;
        entityType: string;
        entityId: string;
        beforeJson: string | null;
        afterJson: string | null;
      };
    }) => Promise<unknown>;
  };
};

type AuditActor = {
  id: string;
  role: string;
};

type AuditSnapshot = Record<string, unknown>;

type CreateAuditLogInput = {
  prisma: AuditLogWriter;
  actor: AuditActor;
  action: string;
  entityType: string;
  entityId: string;
  before?: AuditSnapshot | null;
  after?: AuditSnapshot | null;
};

function serializeAuditSnapshot(
  snapshot: AuditSnapshot | null | undefined
): string | null {
  return snapshot ? JSON.stringify(snapshot) : null;
}

export async function createAuditLog({
  prisma,
  actor,
  action,
  entityType,
  entityId,
  before,
  after,
}: CreateAuditLogInput): Promise<void> {
  await prisma.auditLog.create({
    data: {
      actorId: actor.id,
      actorRole: actor.role,
      action,
      entityType,
      entityId,
      beforeJson: serializeAuditSnapshot(before),
      afterJson: serializeAuditSnapshot(after),
    },
  });
}
