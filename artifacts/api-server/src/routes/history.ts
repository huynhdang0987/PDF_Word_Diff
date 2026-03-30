import { Router, type IRouter } from "express";
import { db, comparisonsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router: IRouter = Router();

router.get("/history", async (req, res) => {
  try {
    const items = await db
      .select({
        id: comparisonsTable.id,
        leftFileName: comparisonsTable.leftFileName,
        rightFileName: comparisonsTable.rightFileName,
        stats: comparisonsTable.stats,
        createdAt: comparisonsTable.createdAt,
      })
      .from(comparisonsTable)
      .orderBy(desc(comparisonsTable.createdAt))
      .limit(50);

    res.json({ items });
  } catch (err) {
    req.log.error({ err }, "Error fetching history");
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

router.get("/history/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    const rows = await db
      .select()
      .from(comparisonsTable)
      .where(eq(comparisonsTable.id, id))
      .limit(1);

    if (!rows.length) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    const item = rows[0];
    res.json({
      id: item.id,
      leftFileName: item.leftFileName,
      rightFileName: item.rightFileName,
      stats: item.stats,
      rows: item.rows,
      createdAt: item.createdAt,
    });
  } catch (err) {
    req.log.error({ err }, "Error fetching history item");
    res.status(500).json({ error: "Failed to fetch history item" });
  }
});

router.delete("/history/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }

    const deleted = await db
      .delete(comparisonsTable)
      .where(eq(comparisonsTable.id, id))
      .returning({ id: comparisonsTable.id });

    if (!deleted.length) {
      res.status(404).json({ error: "Not found" });
      return;
    }

    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Error deleting history item");
    res.status(500).json({ error: "Failed to delete history item" });
  }
});

export default router;
