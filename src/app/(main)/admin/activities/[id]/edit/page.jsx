import ActivityForm from "../../_components/ActivityForm";
import {getCurrentUser} from "@/lib/auth";
import {redirect} from "next/navigation";
import {Workshop} from "@/models/workshop.model";
import connectDB from "@/lib/db";
import {convertToObject} from "@/lib/utility";

export default async function EditActivityPage({params}) {
  const {user} = await getCurrentUser();
  if (!user || user.role !== "admin") redirect("/dashboard");

  const {id} = await params;
  await connectDB();
  const activity = await Workshop.findById(id).lean();

  if (!activity) {
    redirect("/admin/activities");
  }

  return <ActivityForm isEdit={true} initialData={convertToObject(activity)} />;
}
