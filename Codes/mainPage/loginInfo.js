 import { createClient } from "https://esm.sh/@supabase/supabase-js";

    const supabaseUrl = "https://rvmecnvkquwosequsiam.supabase.co";
    const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ2bWVjbnZrcXV3b3NlcXVzaWFtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NjYyNDgsImV4cCI6MjA4MTA0MjI0OH0.W7foTCLoWcmvKwUWDPN7925Cl6LqDUdrbLEiHyVgNJA";

    const supabase = createClient(supabaseUrl, supabaseKey);

    document.addEventListener("DOMContentLoaded", async () => {
        const usernameBox = document.getElementById("username");
        
        if (!usernameBox) {
            console.error("❌ عنصر username وجود ندارد!");
            return;
        }

        const { data, error } = await supabase.auth.getUser();
        if (error || !data.user) {
            usernameBox.innerText = "Guest";
            return;
        }

        const user = data.user;

        const { data: profile } = await supabase
            .from("profiles")
            .select("name")
            .eq("id", user.id)
            .single();

        const nameToShow =
    user?.raw_user_meta_data?.first_name ||  
    profile?.name ||                        
    user?.email?.split("@")[0] ||           
    "Guest";                               


        usernameBox.innerText = nameToShow;
    });