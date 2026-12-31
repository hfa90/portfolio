package br.com.haydenfernandes.meusestudos;

import android.net.Uri;

public class LauncherActivity extends com.google.androidbrowserhelper.trusted.LauncherActivity {
    /** Só abre endereços do Meus estudos, sempre avisando o site que ele está dentro do app. */
    @Override
    protected Uri getLaunchingUrl() {
        Uri inicio = Uri.parse(getString(R.string.inicio));
        Uri u = getIntent().getData();
        if (u == null || !"https".equals(u.getScheme()) || !inicio.getHost().equals(u.getHost())
                || u.getPath() == null || !u.getPath().startsWith(inicio.getPath())) return inicio;
        return u.getQueryParameter("origem") != null ? u
                : u.buildUpon().appendQueryParameter("origem", "android").appendQueryParameter("v", inicio.getQueryParameter("v")).build();
    }
}
