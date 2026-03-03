import type { Knex } from "knex";


export async function up(knex: Knex): Promise<void> {
    await knex.schema.alterTable("tb_appointment", (table) => {
        table.enum("priority", ["low", "medium", "high"],
            {
                useNative: false,
                enumName: "priority"
            }
        )
        .defaultTo("medium")
        .notNullable();
    });

    const hasReason = await knex.schema.hasColumn("tb_appointment", "reason");
    if (!hasReason) {
      await knex.schema.alterTable("tb_appointment", (table) => {
        table.text("reason").nullable();
      });
    }

    const hasIsUrgent = await knex.schema.hasColumn("tb_appointment", "is_urgent");
    if (hasIsUrgent) {
        await knex("tb_appointment").update({ priority: "high" }).where({ is_urgent: true });

        await knex("tb_appointment").update({ priority: "medium" }).where({ is_urgent: false });

        await knex.schema.alterTable("tb_appointment", (table) => {
            table.dropColumn("is_urgent");
        });
    }

}   


export async function down(knex: Knex): Promise<void> {
  const hasReason = await knex.schema.hasColumn("tb_appointment", "reason");
  if (hasReason) {
    await knex.schema.alterTable("tb_appointment", (table) => {
      table.dropColumn("reason");
    });
  }

  // bring back is_urgent (optional)
  await knex.schema.alterTable("tb_appointment", (table) => {
    table.boolean("is_urgent").notNullable().defaultTo(false);
  });

  // map priority back
  const hasPriority = await knex.schema.hasColumn("tb_appointment", "priority");
  if (hasPriority) {
    await knex("tb_appointment")
      .where({ priority: "high" })
      .update({ is_urgent: true });

    await knex.schema.alterTable("tb_appointment", (table) => {
      table.dropColumn("priority");
    });
  }
}
