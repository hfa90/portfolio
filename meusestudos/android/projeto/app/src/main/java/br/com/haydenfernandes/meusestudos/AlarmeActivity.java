package br.com.haydenfernandes.meusestudos;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.AlarmClock;
import android.widget.Toast;

import java.util.ArrayList;

/** Recebe a hora e os dias escolhidos no site e entrega ao relógio do aparelho. */
public class AlarmeActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        Uri u = getIntent().getData();
        String hora = u == null ? null : u.getQueryParameter("hora"), dias = u == null ? null : u.getQueryParameter("dias");
        if (hora != null && dias != null && hora.matches("([01]\\d|2[0-3]):[0-5]\\d") && dias.matches("[0-6](,[0-6]){0,6}")) {
            ArrayList<Integer> semana = new ArrayList<>();
            for (String d : dias.split(",")) {      // no site domingo é 0; no Android é 1
                int n = Integer.parseInt(d) + 1;
                if (!semana.contains(n)) semana.add(n);
            }
            Intent i = new Intent(AlarmClock.ACTION_SET_ALARM)
                    .putExtra(AlarmClock.EXTRA_HOUR, Integer.parseInt(hora.substring(0, 2)))
                    .putExtra(AlarmClock.EXTRA_MINUTES, Integer.parseInt(hora.substring(3)))
                    .putExtra(AlarmClock.EXTRA_DAYS, semana)
                    .putExtra(AlarmClock.EXTRA_MESSAGE, getString(R.string.alarme))
                    .putExtra(AlarmClock.EXTRA_SKIP_UI, false)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            try {
                startActivity(i);
            } catch (ActivityNotFoundException | SecurityException e) {
                Toast.makeText(this, R.string.sem_relogio, Toast.LENGTH_LONG).show();
            }
        }
        finish();
    }
}
