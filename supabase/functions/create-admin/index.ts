import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Vérifier si l'utilisateur existe déjà
    const { data: existingUsers } = await supabase.auth.admin.listUsers();
    const contactUser = existingUsers?.users.find(u => u.email === 'contact@dogconnection.fr');
    const adminUser = existingUsers?.users.find(u => u.email === 'admin@caninedu.fr');

    // Mettre à jour le mot de passe pour contact@dogconnection.fr
    if (contactUser) {
      await supabase.auth.admin.updateUserById(
        contactUser.id,
        { password: 'Admin2024!' }
      );
    }

    // Mettre à jour le mot de passe pour admin@caninedu.fr
    if (adminUser) {
      await supabase.auth.admin.updateUserById(
        adminUser.id,
        { password: 'Admin2024!' }
      );
    }

    let userId: string;

    if (contactUser) {
      userId = contactUser.id;
    } else {
      // Créer un nouvel utilisateur admin
      const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
        email: 'contact@dogconnection.fr',
        password: 'Admin2024!',
        email_confirm: true,
        user_metadata: {
          full_name: 'Administrateur'
        }
      });

      if (signUpError) throw signUpError;
      userId = authData.user.id;

      // Attendre que le profil soit créé par le trigger
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Mettre à jour le rôle en admin
    const { error: updateError } = await supabase
      .from('user_profiles')
      .upsert({ 
        user_id: userId,
        email: 'contact@dogconnection.fr',
        full_name: 'Administrateur',
        role: 'admin' 
      }, {
        onConflict: 'user_id'
      });

    if (updateError) throw updateError;

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Administrateur créé avec succès',
        credentials: {
          email: 'contact@dogconnection.fr',
          password: 'Admin2024!'
        }
      }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      },
    );
  }
});